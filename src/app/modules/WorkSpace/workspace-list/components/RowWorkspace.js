import React, { useCallback, useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import dayjs from 'dayjs'
import { useMutation } from '@apollo/client'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import EditWorkspaceName from './EditWorkspaceName'
import ConfirmRemoveModal from './modals/ConfirmRemoveModal'
import ConfirmActiveModal from './modals/ConfirmActiveModal'
import PreviewModal from './modals/PreviewModal'
import mutate_opUpsertWorkspace from '../../../../../graphql/mutate_opUpsertWorkspace'
import mutate_opDeletesWorkSpace from '../../../../../graphql/mutate_opDeletesWorkSpace'
import { transformWorkspaceDataFromAPI } from '../../workspace-action/utils/transformWorkspaceDataFromAPI'
import { transformWorkspaceDataForAPI } from '../../workspace-action/utils/transformWorkspaceData'
import { Checkbox, DropdownWrapper } from '../../../../../ui/common'

const RowWorkspace = ({ workspace, isSelected, setIds, onUpdateWorkspace }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const user = useSelector((state) => state.auth.user)
    const userId = user?.id
    const smeId = user?.sme_id

    const [showConfirmRemoveModal, setShowConfirmRemoveModal] = useState(false)
    const [showConfirmActiveModal, setShowConfirmActiveModal] = useState(false)
    const [showPreviewModal, setShowPreviewModal] = useState(false)
    const [hovered, setHovered] = useState(false)

    const [opUpsertWorkspace, { loading: loadingSetActive }] = useMutation(mutate_opUpsertWorkspace, {
        awaitRefetchQueries: true,
    })

    const [opDeletesWorkSpace] = useMutation(mutate_opDeletesWorkSpace, {
        awaitRefetchQueries: true,
    })

    // chuyển toàn bộ trạng thái về boolean thật
    const isActive = !!workspace?.is_default
    const skipConfirm = localStorage.getItem('workspace_confirm_skip') == '1'

    // Hàm xử lý set workspace làm active
    const handleSetActiveWorkspace = useCallback(async (skipConfirmChecked = false) => {
        try {
            // Parse config từ workspace
            let configData;
            try {
                const parsedConfig = typeof workspace.config === 'string'
                    ? JSON.parse(workspace.config)
                    : workspace.config;

                // Transform từ API format sang UI format
                const uiData = transformWorkspaceDataFromAPI({
                    name: workspace.name,
                    config: parsedConfig
                });

                // Transform lại sang API format (giống như create.js)
                configData = transformWorkspaceDataForAPI(uiData);
            } catch (error) {
                console.error('Error parsing workspace config:', error);
                // Nếu parse lỗi, dùng config gốc
                configData = typeof workspace.config === 'string'
                    ? JSON.parse(workspace.config)
                    : workspace.config;
            }

            // Gửi mutation với is_default = true
            const { data } = await opUpsertWorkspace({
                variables: {
                    input: {
                        id: Number(workspace.id),
                        name: workspace.name || '',
                        config: JSON.stringify(configData),
                        description: workspace.description || '',
                        is_default: true,
                        is_template: workspace.is_template || false,
                        sme_id: smeId,
                        user_id: userId,
                    },
                },
            });

            if (data?.opUpsertWorkspace?.success) {
                addToast(
                    formatMessage({ defaultMessage: 'Áp dụng workspace thành công' }),
                    { appearance: 'success' }
                );
                // Refresh workspace list nếu có callback
                if (onUpdateWorkspace) {
                    onUpdateWorkspace(workspace.id, { ...workspace, is_default: 1 });
                }
            } else {
                addToast(
                    data?.opUpsertWorkspace?.message || formatMessage({ defaultMessage: 'Áp dụng workspace thất bại' }),
                    { appearance: 'error' }
                );
            }
        } catch (error) {
            console.error('Error setting workspace as active:', error);
            addToast(
                formatMessage({ defaultMessage: 'Có lỗi xảy ra khi áp dụng workspace' }),
                { appearance: 'error' }
            );
        }
    }, [addToast, formatMessage, onUpdateWorkspace, opUpsertWorkspace, smeId, userId, workspace])

    const renderAction = useMemo(() => (
        <div className="tw-flex tw-justify-center tw-items-center">
            <DropdownWrapper
                toggle={formatMessage({ defaultMessage: 'Chọn' })}
                options={[
                    {
                        authKeys: ['workspace_management_action'],
                        condition: !isActive,
                        label: formatMessage({ defaultMessage: 'Sử dụng' }),
                        onClick: () => {
                            if (isActive) return

                            if (skipConfirm) {
                                handleSetActiveWorkspace(true)
                                return
                            }

                            setShowConfirmActiveModal(true)
                        },
                    },
                    {
                        authKeys: ['workspace_management_view'],
                        label: formatMessage({ defaultMessage: 'Xem trước' }),
                        onClick: () => setShowPreviewModal(true),
                    },
                    {
                        authKeys: ['workspace_management_action'],
                        label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                        onClick: () => window.open(`/workspace/edit/${workspace.id}`, '_blank'),
                    },
                    {
                        authKeys: ['workspace_management_action'],
                        condition: !isActive,
                        label: formatMessage({ defaultMessage: 'Xoá' }),
                        onClick: () => setShowConfirmRemoveModal(true),
                    },
                ]}
                variant="default"
            />
        </div>
    ), [formatMessage, handleSetActiveWorkspace, isActive, skipConfirm, workspace.id])

    return (
        <>
            <tr className="acd borderRight">
                <td style={{ textAlign: 'center' }}>
                    <Checkbox
                        isSelected={isSelected}
                        onChange={() => {
                            if (isSelected) {
                                setIds(prev => prev.filter(item => item.id != workspace.id))
                            } else {
                                setIds(prev => [...prev, workspace])
                            }
                        }}
                        size='checkbox-md'
                    />
                </td>

                <td>
                    <div className="d-flex align-items-center"
                        onMouseEnter={() => setHovered(true)}
                        onMouseLeave={() => setHovered(false)}
                    >
                        <span className="mr-2" style={{ fontSize: '14px' }}>{workspace?.name}</span>

                        {hovered && <EditWorkspaceName
                            value={workspace?.name}
                            onConfirm={async (newName) => {
                                try {
                                    // Parse config từ workspace
                                    let configData;
                                    try {
                                        const parsedConfig = typeof workspace.config === 'string'
                                            ? JSON.parse(workspace.config)
                                            : workspace.config;

                                        // Transform từ API format sang UI format
                                        const uiData = transformWorkspaceDataFromAPI({
                                            name: newName,
                                            config: parsedConfig
                                        });

                                        // Transform lại sang API format
                                        configData = transformWorkspaceDataForAPI(uiData);
                                    } catch (error) {
                                        console.error('Error parsing workspace config:', error);
                                        configData = typeof workspace.config === 'string'
                                            ? JSON.parse(workspace.config)
                                            : workspace.config;
                                    }

                                    // Gửi mutation với name mới
                                    const { data } = await opUpsertWorkspace({
                                        variables: {
                                            input: {
                                                id: Number(workspace.id),
                                                name: newName || '',
                                                config: JSON.stringify(configData),
                                                description: workspace.description || '',
                                                is_default: workspace.is_default || false,
                                                is_template: workspace.is_template || false,
                                                sme_id: user?.sme_id,
                                                user_id: user?.id,
                                            },
                                        },
                                    });

                                    if (data?.opUpsertWorkspace?.success) {
                                        addToast(
                                            formatMessage({ defaultMessage: 'Cập nhật tên workspace thành công' }),
                                            { appearance: 'success' }
                                        );
                                        if (onUpdateWorkspace) {
                                            onUpdateWorkspace(workspace.id, { ...workspace, name: newName });
                                        }
                                    } else {
                                        addToast(
                                            data?.opUpsertWorkspace?.message || formatMessage({ defaultMessage: 'Cập nhật tên workspace thất bại' }),
                                            { appearance: 'error' }
                                        );
                                    }
                                } catch (error) {
                                    console.error('Error updating workspace name:', error);
                                    addToast(
                                        formatMessage({ defaultMessage: 'Có lỗi xảy ra khi cập nhật tên workspace' }),
                                        { appearance: 'error' }
                                    );
                                }
                            }}
                        >
                            <span title='Chỉnh sửa tên workspace'>
                                <svg width="16" height="16" fill="#6a6a6a" viewBox="0 0 16 16" style={{ cursor: 'pointer' }}>
                                    <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zM13.752 4.396l-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"></path>
                                    <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"></path>
                                </svg>
                            </span>
                        </EditWorkspaceName>}
                    </div>
                </td>

                <td className="pt-6 fs-14">
                    <div
                        style={{
                            backgroundColor: isActive ? '#eeffee' : '#f1f1f1',
                            color: isActive ? '#17992d' : '#6a6a6a',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            width: 'fit-content',
                            fontSize: '13px'
                        }}
                    >
                        {isActive
                            ? formatMessage({ defaultMessage: 'Đang sử dụng' })
                            : formatMessage({ defaultMessage: 'Nháp' })}
                    </div>
                </td>

                <td className="pt-6 fs-14">
                    {workspace?.updated_at
                        ? dayjs(workspace.updated_at).format('DD/MM/YYYY HH:mm')
                        : '--'}
                </td>

                <td className="pt-6 fs-14" style={{ textAlign: 'center' }}>
                    {renderAction}
                </td>
            </tr>

            {showConfirmRemoveModal && (
                <ConfirmRemoveModal
                    show={showConfirmRemoveModal}
                    workspace={workspace}
                    onHide={() => setShowConfirmRemoveModal(false)}
                    onConfirm={async () => {
                        try {
                            const { data } = await opDeletesWorkSpace({
                                variables: {
                                    ids: [Number(workspace.id)]
                                }
                            });

                            if (data?.opDeletesWorkSpace?.success) {
                                addToast(
                                    formatMessage({ defaultMessage: 'Xóa workspace thành công' }),
                                    { appearance: 'success' }
                                );
                                setShowConfirmRemoveModal(false);
                                // Remove from selected ids if exists
                                setIds(prev => prev.filter(item => String(item.id) !== String(workspace.id)));
                                // Call parent callback to refresh list
                                if (onUpdateWorkspace) {
                                    onUpdateWorkspace(workspace.id, null);
                                }
                            } else {
                                addToast(
                                    data?.opDeletesWorkSpace?.message || formatMessage({ defaultMessage: 'Xóa workspace thất bại' }),
                                    { appearance: 'error' }
                                );
                            }
                        } catch (error) {
                            console.error('Error deleting workspace:', error);
                            addToast(
                                formatMessage({ defaultMessage: 'Có lỗi xảy ra khi xóa workspace' }),
                                { appearance: 'error' }
                            );
                        }
                    }}
                />
            )}

            {showConfirmActiveModal && (
                <ConfirmActiveModal
                    show={showConfirmActiveModal}
                    workspace={workspace}
                    onHide={() => setShowConfirmActiveModal(false)}
                    onConfirm={async (checked) => {
                        if (checked) {
                            localStorage.setItem('workspace_confirm_skip', '1')
                        }

                        await handleSetActiveWorkspace(checked)
                        setShowConfirmActiveModal(false)
                    }}
                    isSaving={loadingSetActive}
                />
            )}

            {showPreviewModal && (
                <PreviewModal
                    show={showPreviewModal}
                    workspaceId={workspace.id}
                    onHide={() => setShowPreviewModal(false)}
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                />
            )}
        </>
    )
}

export default RowWorkspace
