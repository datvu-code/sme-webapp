import React from 'react';
import { formatNumberToCurrency } from '../../../../../utils';
import Alert from '@/ui/common/Alert';

const CampaignHeader = ({ formatMessage, totalBudget, totalROI }) => {
    const budgetText = totalBudget != null ? `${formatNumberToCurrency(totalBudget)} VNĐ` : '--';
    const roiText = totalROI ?? '--';

    return (
        <div className="tw-flex tw-flex-col tw-gap-4 tw-mb-4">
            <div className='card-title mb-0'>
                <h5 className="mb-1">
                    {formatMessage({ defaultMessage: 'Danh sách chiến dịch' })}
                </h5>
                <p className="text-muted mb-0">
                    {formatMessage({
                        defaultMessage:
                            "Dữ liệu báo cáo được tự động cập nhật định kỳ 15 phút/lần tại các thời điểm: 00, 15, 30 và 45 phút mỗi giờ.",
                    })}
                </p>
            </div>

            <Alert
                type="info"
                message={
                    <div className="tw-space-y-1">
                        <div>
                            {formatMessage({ defaultMessage: 'Tổng ngân sách dự kiến chạy: ' })}
                            <span className="tw-font-medium"> {budgetText}</span>
                        </div>
                        <div>
                            {formatMessage({ defaultMessage: 'ROI mục tiêu: ' })}
                            <span className="tw-font-medium"> {roiText}</span>
                        </div>
                    </div>
                }
            />
        </div>
    );
};

export default CampaignHeader;