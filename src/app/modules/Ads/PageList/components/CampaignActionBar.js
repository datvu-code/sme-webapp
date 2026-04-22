import React from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { ConfigTableIcon } from '../../icons/ConfigTableIcon';
import { DropdownWrapper } from '@/ui/common';

const CampaignActionBar = ({
    ids,
    isBulkProcessing,
    formatMessage,
    handleBulkEnableDisable,
    handleBulkEditClick,
    handleLoadAllCampaign,
    setModalConfirmCampaign
}) => {
    return (
        <div className='d-flex align-items-center justify-content-between w-100'>
            <div className="d-flex align-items-center">
                <AuthorizationWrapper keys={['list_campaign_edit']}>
                    <DropdownWrapper
                        toggle={formatMessage({ defaultMessage: 'Thao tác hàng loạt' })}
                        variant={ids.length && !isBulkProcessing ? 'primary' : 'secondary'}
                        toggleProps={{
                            disabled: !ids.length || isBulkProcessing,
                        }}
                        options={[
                            {
                                condition: ids.length && !isBulkProcessing,
                                authKeys: ['list_campaign_edit'],
                                label: formatMessage({ defaultMessage: 'Bật chiến dịch' }),
                                onClick: () => {
                                    if (!ids.length || isBulkProcessing) return;
                                    handleBulkEnableDisable(true);
                                },
                            },
                            {
                                condition: ids.length && !isBulkProcessing,
                                authKeys: ['list_campaign_edit'],
                                label: formatMessage({ defaultMessage: 'Tắt chiến dịch' }),
                                onClick: () => {
                                    if (!ids.length || isBulkProcessing) return;
                                    handleBulkEnableDisable(false);
                                },
                            },
                            {
                                condition: ids.length && !isBulkProcessing,
                                authKeys: ['list_campaign_edit'],
                                label: formatMessage({ defaultMessage: 'Chỉnh sửa hàng loạt' }),
                                onClick: () => {
                                    if (!ids.length || isBulkProcessing) return;
                                    handleBulkEditClick();
                                },
                            },
                        ]}
                    />
                </AuthorizationWrapper>
                <div className="ml-4" style={{ fontSize: 14 }}>
                    {formatMessage({ defaultMessage: "Đã chọn:" })} <span className={`${ids?.length ? 'text-primary' : ''}`}>{ids?.length}{' '}{formatMessage({ defaultMessage: "chiến dịch" })}</span>
                </div>
            </div>
            <div className='d-flex align-items-center justify-content-center' style={{ gap: 4 }}>
                <AuthorizationWrapper keys={['list_campaign_view']}>
                    <div
                        role='button'
                        className="config-campaign-icon"
                        onClick={() => setModalConfirmCampaign(true)}
                    >
                        <OverlayTrigger overlay={
                            <Tooltip>{formatMessage({ defaultMessage: 'Cấu hình bảng' })}</Tooltip>
                        }>
                            <ConfigTableIcon />
                        </OverlayTrigger>
                    </div >
                </AuthorizationWrapper>
            </div>
        </div>
    );
};

export default CampaignActionBar;