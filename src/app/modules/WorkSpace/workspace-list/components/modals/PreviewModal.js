import React, { useMemo, useState } from 'react'
import { Modal, ModalBody, ModalFooter, ModalTitle } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useMutation, useQuery } from '@apollo/client'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import { useHistory } from 'react-router-dom'
import { NestedGridLayout } from '../../../workspace-action/NestedGridLayout'
import { SectionProvider } from '../../../workspace-action/contexts/SectionContext'
import { transformWorkspaceDataFromAPI } from '../../../workspace-action/utils/transformWorkspaceDataFromAPI'
import { transformWorkspaceDataForAPI } from '../../../workspace-action/utils/transformWorkspaceData'
import LoadingDialog from '../../../../ProductsStore/product-new/LoadingDialog'
import query_OpFindWorkSpace from '../../../../../../graphql/query_ opFindWorkSpace'
import ConfirmActiveModal from './ConfirmActiveModal'
import mutate_opUpsertWorkspace from '../../../../../../graphql/mutate_opUpsertWorkspace'
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper'

const PreviewModalContent = ({ show, workspaceId, onHide, workspace, onUpdateWorkspace, isFromPreview = false }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const user = useSelector((state) => state.auth.user)
    const history = useHistory()
    const workspaceFilter = { rangeTime: [], connectorChannelCode: "" }

    const { data, loading } = useQuery(query_OpFindWorkSpace, {
        variables: { id: Number(workspaceId) },
        skip: !workspaceId || !show,
        fetchPolicy: "cache-and-network",
    })

    const [opUpsertWorkspace, { loading: loadingSetActive }] = useMutation(mutate_opUpsertWorkspace, {
        awaitRefetchQueries: true,
    })

    // Ưu tiên dùng data từ API, nếu không có thì dùng workspace từ props
    const apiWorkspaceData = data?.opFindWorkSpace ? data.opFindWorkSpace : workspace

    const initialWorkspaceData = useMemo(
        () => apiWorkspaceData ? transformWorkspaceDataFromAPI(apiWorkspaceData) : null,
        [apiWorkspaceData]
    )

    const skipConfirm = localStorage.getItem('workspace_confirm_skip') == '1'
    const [showConfirmActiveModal, setShowConfirmActiveModal] = useState(false)
    const [pendingUseWorkspace, setPendingUseWorkspace] = useState(null)

    const handleUseWorkspace = () => {
        // Sử dụng apiWorkspaceData (đã được xử lý ưu tiên API hoặc props)
        if (!apiWorkspaceData) return

        if (skipConfirm) {
            // Áp dụng ngay, bỏ qua modal
            applyWorkspace(apiWorkspaceData)
            return
        }

        setPendingUseWorkspace(apiWorkspaceData)
        setShowConfirmActiveModal(true)
    }

    const handleCloseConfirmModal = () => {
        setShowConfirmActiveModal(false)
        setPendingUseWorkspace(null)
    }

    const applyWorkspace = async (workspaceToApply) => {
        if (!workspaceToApply) return

        try {
            // Transform config if needed
            let configData
            try {
                const parsedConfig = typeof workspaceToApply.config === 'string'
                    ? JSON.parse(workspaceToApply.config)
                    : workspaceToApply.config

                const uiData = transformWorkspaceDataFromAPI({
                    name: workspaceToApply.name,
                    config: parsedConfig
                })
                configData = transformWorkspaceDataForAPI(uiData)
            } catch (e) {
                console.warn('applyWorkspace - parse/transform failed, using original config', e)
                configData = typeof workspaceToApply.config === 'string'
                    ? JSON.parse(workspaceToApply.config)
                    : workspaceToApply.config
            }

            const { data } = await opUpsertWorkspace({
                variables: {
                    input: {
                        ...(!isFromPreview ? { id: workspaceToApply.id ? Number(workspaceToApply.id) : undefined } : {}),
                        name: workspaceToApply.name || '',
                        config: JSON.stringify(configData),
                        description: workspaceToApply.description || '',
                        is_default: true,
                        is_template: false,
                        sme_id: user?.sme_id,
                        user_id: user?.id,
                    }
                }
            })

            if (data?.opUpsertWorkspace?.success) {
                addToast(
                    formatMessage({ defaultMessage: 'Áp dụng workspace thành công' }),
                    { appearance: 'success' }
                )
                // Reload danh sách workspace
                if (onUpdateWorkspace) {
                    onUpdateWorkspace(workspaceToApply.id, { ...workspaceToApply, is_default: 1 })
                }
                if (onHide) onHide()
            } else {
                addToast(
                    data?.opUpsertWorkspace?.message || formatMessage({ defaultMessage: 'Áp dụng workspace thất bại' }),
                    { appearance: 'error' }
                )
            }
        } catch (error) {
            console.error('Error applying workspace:', error)
            addToast(
                formatMessage({ defaultMessage: 'Có lỗi khi áp dụng workspace' }),
                { appearance: 'error' }
            )
        }
    }

    return (<>
        {/* Preview Modal - luôn hiển thị nếu được gọi */}
        {/* Ẩn modal cha khi modal con (ConfirmActiveModal) đang mở */}
        <Modal show={show && !showConfirmActiveModal} onHide={onHide} centered size='xl' style={{ maxWidth: '97vw' }}>
            <ModalTitle style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{formatMessage({ defaultMessage: 'Xem trước ' })} {isFromPreview && <span>{apiWorkspaceData?.name}</span>}</span>
                <div role='button' onClick={onHide} style={{ cursor: 'pointer' }}>
                    <i className='fas fa-times' />
                </div>
            </ModalTitle>
            <ModalBody style={{ padding: '20px', minHeight: '500px', maxHeight: '80vh', overflow: 'auto' }}>
                {loading ? (
                    <LoadingDialog show={loading} />
                ) : (
                    <NestedGridLayout
                        workspace={{ name: apiWorkspaceData?.name || '', filter: workspaceFilter }}
                        initialWorkspaceData={initialWorkspaceData}
                        isPreview={true}
                        isHomepage={false}
                    />
                )}
            </ModalBody>
            <ModalFooter style={{ height: '64px', padding: '12px 21px', borderTop: 'none' }}>
                <button className='btn btn-secondary' onClick={onHide}>
                    {formatMessage({ defaultMessage: 'Quay lại' })}
                </button>
                <AuthorizationWrapper keys={['workspace_management_action']}>
                    <button className='btn btn-secondary' onClick={
                        () => {
                            onHide()
                            if (!isFromPreview) {
                                window.open(`/workspace/edit/${workspaceId}`, '_blank')
                            } else {
                                // Điều hướng sang trang tạo và truyền dữ liệu qua state
                                history.push('/workspace/create', {
                                    templateWorkspace: apiWorkspaceData,
                                    isFromTemplate: true,
                                });
                            }
                        }} >
                        {formatMessage({ defaultMessage: 'Tùy chỉnh' })}
                    </button>
                </AuthorizationWrapper>

                <AuthorizationWrapper keys={['workspace_management_action']}>
                    <button className='btn btn-primary' onClick={handleUseWorkspace}>
                        {formatMessage({ defaultMessage: 'Sử dụng' })}
                    </button>
                </AuthorizationWrapper>
            </ModalFooter>
        </Modal>

        {/* ConfirmActiveModal - modal con của PreviewModal */}
        {showConfirmActiveModal && pendingUseWorkspace && (
            <ConfirmActiveModal
                show={showConfirmActiveModal}
                workspace={pendingUseWorkspace}
                onHide={handleCloseConfirmModal}
                onConfirm={async (checked) => {
                    if (checked) {
                        localStorage.setItem('workspace_confirm_skip', '1')
                    }
                    await applyWorkspace(pendingUseWorkspace)
                    handleCloseConfirmModal()
                }}
                isSaving={loadingSetActive}
            />
        )}
    </>)
}

const PreviewModal = ({ show, onHide, workspaceId, workspace, onUpdateWorkspace, isFromPreview = false }) => {
    if (!workspaceId) return null

    return (
        <SectionProvider>
            <PreviewModalContent show={show} workspaceId={workspaceId} onHide={onHide} workspace={workspace} onUpdateWorkspace={onUpdateWorkspace} isFromPreview={isFromPreview} />
        </SectionProvider>
    )
}

export default PreviewModal