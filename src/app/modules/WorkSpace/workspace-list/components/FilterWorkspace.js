import React, { useState } from 'react'
import { useIntl } from 'react-intl'
import { useMutation } from '@apollo/client'
import { useToasts } from 'react-toast-notifications'
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import ConfirmRemoveAllModal from './modals/ConfirmRemoveAllModal';
import WarningModal from './modals/WarningModal';
import TemplateModal from './modals/TemplateModal';
import mutate_opDeletesWorkSpace from '../../../../../graphql/mutate_opDeletesWorkSpace';
import { Button, DropdownWrapper, Input } from '../../../../../ui/common';
import Card from '../../../../../ui/common/Card';

const FilterWorkspace = ({
    keyword,
    setKeyword,
    onSearch,
    ids,
    setIds,
    templateWorkspaces,
    templateLoading,
    onOpenTemplateModal,
    onUpdateWorkspace,
}) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [showConfirmRemoveAllModal, setShowConfirmRemoveAllModal] = useState(false)
    const [showWarningModal, setShowWarningModal] = useState(false)
    const [showTemplateModal, setShowTemplateModal] = useState(false)

    const [opDeletesWorkSpace, { loading: loadingDelete }] = useMutation(mutate_opDeletesWorkSpace, {
        awaitRefetchQueries: true,
    })

    // Hàm xoá workspace đang active khỏi ids (bỏ tick workspace đang sử dụng)
    const removeActiveWorkspaceFromIds = () => {
        setIds(prev => prev.filter(item => item.is_default != 1))
    }
    const handleKeyPress = (e) => {
        if (e.key == 'Enter') onSearch();
    };

    return (
        <div>
            <Card className='tw-mb-4'>
                <div className='tw-w-1/2' >
                    <Input
                        type="text"
                        leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                        placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên workspace" })}
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                </div>
            </Card>

            <Card isCardInline>
                <div
                    className="tw-flex tw-items-center tw-justify-between tw-mb-1"
                >
                    <div className="tw-flex tw-items-center tw-gap-2">
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: 'Thao tác hàng loạt' })}
                            variant={ids.length ? 'primary' : 'secondary'}
                            toggleProps={{ disabled: !ids.length }}
                            options={[
                                {
                                    authKeys: ['workspace_management_action'],
                                    label: formatMessage({ defaultMessage: 'Xóa tất cả' }),
                                    onClick: () => {
                                        const hasActiveWorkspace = ids.some(item => item.is_default == 1)
                                        if (hasActiveWorkspace) {
                                            setShowWarningModal(true)
                                        } else {
                                            setShowConfirmRemoveAllModal(true)
                                        }
                                    },
                                },
                            ]}
                        />
                        <span>
                            {formatMessage({ defaultMessage: "Đã chọn: " })} <span className={` ${ids?.length ? 'tw-text-primary' : ''}`}>{ids?.length} {formatMessage({ defaultMessage: "workspace" })}</span>
                        </span>
                    </div>
                    <AuthorizationWrapper keys={["workspace_management_action"]}>
                        <div className='tw-flex tw-items-center tw-gap-2'>
                            <Button
                                variant="secondary"
                                leftIcon={<GirdAddIcon />}
                                onClick={() => {
                                    onOpenTemplateModal()
                                    setShowTemplateModal(true)
                                }}
                                className="tw-min-w-[120px]"
                            >
                                {formatMessage({ defaultMessage: "Tạo mới từ template" })}
                            </Button>
                            <Button
                                variant="primary"
                                onClick={() => window.open('/workspace/create', '_blank')}
                            >
                                {formatMessage({ defaultMessage: "+ Tạo" })}
                            </Button>
                        </div>
                    </AuthorizationWrapper>

                </div>
            </Card>
            <ConfirmRemoveAllModal
                show={showConfirmRemoveAllModal}
                onHide={() => setShowConfirmRemoveAllModal(false)}
                onConfirm={async () => {
                    try {
                        const workspaceIds = ids.map(item => Number(item.id));
                        const { data } = await opDeletesWorkSpace({
                            variables: {
                                ids: workspaceIds
                            }
                        });

                        if (data?.opDeletesWorkSpace?.success) {
                            addToast(
                                formatMessage({ defaultMessage: 'Xóa workspace thành công' }),
                                { appearance: 'success' }
                            );
                            setShowConfirmRemoveAllModal(false);
                            // Clear selected ids
                            setIds([]);
                            // Call parent callback to refresh list
                            if (onUpdateWorkspace) {
                                onUpdateWorkspace();
                            }
                        } else {
                            addToast(
                                data?.opDeletesWorkSpace?.message || formatMessage({ defaultMessage: 'Xóa workspace thất bại' }),
                                { appearance: 'error' }
                            );
                        }
                    } catch (error) {
                        console.error('Error deleting workspaces:', error);
                        addToast(
                            formatMessage({ defaultMessage: 'Có lỗi xảy ra khi xóa workspace' }),
                            { appearance: 'error' }
                        );
                    }
                }}
                isSaving={loadingDelete}
            />

            {showWarningModal && (
                <WarningModal
                    show={showWarningModal}
                    onHide={() => setShowWarningModal(false)}
                    onConfirm={() => {
                        // Tự động uncheck workspace đang hoạt động và giữ nguyên các item khác
                        removeActiveWorkspaceFromIds()
                        setShowWarningModal(false)
                    }}
                />
            )}

            {showTemplateModal && (
                <TemplateModal
                    show={showTemplateModal}
                    onHide={() => setShowTemplateModal(false)}
                    workspaces={templateWorkspaces}
                    loading={templateLoading}
                    onUpdateWorkspace={onUpdateWorkspace}
                />
            )}
        </div>
    )
}

export default FilterWorkspace

export const GirdAddIcon = () => {
    return (
        <svg viewBox="64 64 896 896" focusable="false" data-icon="appstore-add" width="1em" height="1em" fill="currentColor" aria-hidden="true"><defs><style></style></defs>
            <path d="M464 144H160c-8.8 0-16 7.2-16 16v304c0 8.8 7.2 16 16 16h304c8.8 0 16-7.2 16-16V160c0-8.8-7.2-16-16-16zm-52 268H212V212h200v200zm452-268H560c-8.8 0-16 7.2-16 16v304c0 8.8 7.2 16 16 16h304c8.8 0 16-7.2 16-16V160c0-8.8-7.2-16-16-16zm-52 268H612V212h200v200zm52 132H560c-8.8 0-16 7.2-16 16v304c0 8.8 7.2 16 16 16h304c8.8 0 16-7.2 16-16V560c0-8.8-7.2-16-16-16zm-52 268H612V612h200v200zM424 712H296V584c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v128H104c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8h128v128c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V776h128c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8z">
            </path>
        </svg>
    )
}