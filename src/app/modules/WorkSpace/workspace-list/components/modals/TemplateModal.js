import React, { useState } from 'react'
import { Modal, ModalBody, ModalFooter, ModalTitle } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useMutation } from '@apollo/client'
import { useToasts } from 'react-toast-notifications'
import { useSelector } from 'react-redux'
import mutate_opUpsertWorkspace from '../../../../../../graphql/mutate_opUpsertWorkspace'
import { transformWorkspaceDataFromAPI } from '../../../workspace-action/utils/transformWorkspaceDataFromAPI'
import { transformWorkspaceDataForAPI } from '../../../workspace-action/utils/transformWorkspaceData'
import ConfirmActiveModal from './ConfirmActiveModal'
import PreviewModal from './PreviewModal'
import LoadingDialog from '../../../../ProductsStore/product-new/LoadingDialog'

const TemplateModal = ({ show, onHide, workspaces, loading = false, onUpdateWorkspace }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const user = useSelector((state) => state.auth.user)

    const [showPreviewModal, setShowPreviewModal] = useState(false)
    const [previewWorkspaceId, setPreviewWorkspaceId] = useState(null)
    const [previewWorkspace, setPreviewWorkspace] = useState(null)
    const [showConfirmActiveModal, setShowConfirmActiveModal] = useState(false)
    const [pendingUseWorkspace, setPendingUseWorkspace] = useState(null)

    const [opUpsertWorkspace, { loading: loadingSetActive }] = useMutation(mutate_opUpsertWorkspace, {
        awaitRefetchQueries: true,
    })

    const skipConfirm = localStorage.getItem('workspace_confirm_skip') == '1'

    const openPreview = (workspaceId) => {
        // Tìm workspace từ mảng workspaces
        const workspace = workspaces?.find(ws => ws?.id == workspaceId)
        setPreviewWorkspaceId(workspaceId)
        setPreviewWorkspace(workspace || null)
        setShowPreviewModal(true)
    }

    const handleClosePreviewModal = () => {
        setShowPreviewModal(false)
        setPreviewWorkspaceId(null)
        setPreviewWorkspace(null)
    }

    const handleUseWorkspace = (workspace) => {
        // if skip confirm set, apply immediately
        if (!workspace) return

        if (skipConfirm) {
            // Áp dụng ngay, bỏ qua modal
            applyWorkspace(workspace)
            return
        }

        setPendingUseWorkspace(workspace)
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
                if (onUpdateWorkspace && workspaceToApply.id) {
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
        {loading && <LoadingDialog show={loading} />}

        {/* Modal cha - ẩn khi có modal con */}
        {!showPreviewModal && !showConfirmActiveModal && (
            <Modal show={show} onHide={onHide} centered size='lg'>
                <ModalTitle style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{formatMessage({ defaultMessage: 'Template mẫu' })}</span>
                    <div role='button' onClick={onHide} style={{ cursor: 'pointer' }}>
                        <i className='fas fa-times' />
                    </div>
                </ModalTitle>
                <ModalBody style={{ overflowY: 'auto', height: '370px', paddingBottom: '8px' }}>
                    <div
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}
                    >
                        {!loading && workspaces?.length == 0 &&
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', height: '100%' }}>
                                {formatMessage({ defaultMessage: 'Không có template nào' })}
                            </div>}
                        {!loading && workspaces
                            ?.filter(workspace => workspace?.is_template == true)
                            ?.map((workspace, index) => (
                                <div
                                    key={index}
                                    style={{
                                        border: '1px solid #dee2e6',
                                        borderRadius: '10px',
                                        padding: '16px',
                                        background: '#fff',
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        minHeight: 100
                                    }}
                                >
                                    <span style={{ fontSize: '16px', fontWeight: '600', display: 'block' }}>
                                        {workspace?.name}
                                    </span>

                                    <div className="d-flex" style={{ gap: '10px', marginTop: '8px' }}>
                                        <div
                                            role="button"
                                            className="d-flex align-items-center"
                                            style={{
                                                width: 'fit-content',
                                                border: "1px solid #D1D3E0",
                                                borderRadius: 6,
                                                padding: "6px 12px",
                                                cursor: "pointer",
                                                transition: "all 0.3s ease",
                                            }}
                                            onClick={() => openPreview(workspace?.id)}
                                        >
                                            <EyeIcon />
                                            <span style={{ marginLeft: '4px' }}>{formatMessage({ defaultMessage: "Xem trước" })}</span>
                                        </div>

                                        <div
                                            role="button"
                                            className="d-flex align-items-center"
                                            style={{
                                                width: 'fit-content',
                                                border: "1px solid #ff5629",
                                                borderRadius: 6,
                                                padding: "6px 12px",
                                                cursor: "pointer",
                                                transition: "all 0.3s ease",
                                                backgroundColor: '#ff5629',
                                            }}
                                            onClick={() => handleUseWorkspace(workspace)}
                                        >
                                            <PlusIcon />
                                            <span style={{ marginLeft: '4px', color: '#fff' }}>{formatMessage({ defaultMessage: 'Sử dụng' })}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </ModalBody>
                <ModalFooter style={{ height: '8px', padding: 4, borderTop: 'none' }}></ModalFooter>
            </Modal>
        )}

        {/* Preview modal - modal con */}
        {showPreviewModal && (
            <PreviewModal
                show={showPreviewModal}
                workspaceId={previewWorkspaceId}
                onHide={handleClosePreviewModal}
                workspace={previewWorkspace}
                onUpdateWorkspace={onUpdateWorkspace}
                isFromPreview={true}
            />
        )}

        {/* Confirm apply modal - modal con */}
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

export default TemplateModal

export const EyeIcon = () => {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 8C10 8.53043 9.78929 9.03914 9.41421 9.41421C9.03914 9.78929 8.53043 10 8 10C7.46957 10 6.96086 9.78929 6.58579 9.41421C6.21071 9.03914 6 8.53043 6 8C6 7.46957 6.21071 6.96086 6.58579 6.58579C6.96086 6.21071 7.46957 6 8 6C8.53043 6 9.03914 6.21071 9.41421 6.58579C9.78929 6.96086 10 7.46957 10 8Z" stroke="black" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M1.33325 7.99992C2.39992 5.26859 4.89059 3.33325 7.99992 3.33325C11.1093 3.33325 13.5999 5.26859 14.6666 7.99992C13.5999 10.7313 11.1093 12.6666 7.99992 12.6666C4.89059 12.6666 2.39992 10.7313 1.33325 7.99992Z" stroke="black" stroke-linecap="round" stroke-linejoin="round" />
        </svg>

    )
}

export const PlusIcon = () => {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 3V13M13 8H3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>

    )
}