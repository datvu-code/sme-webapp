import React from "react";
import { useIntl } from "react-intl";
import { TYPE_CAMPAIGN_OPTION } from "../../constants";
import { MeasureSelector } from "./MeasureSelector";
import { ReSelectStandalone } from "@/ui/common";

const AdsOverviewMetrics = ({
  typeCampaign,
  onSelectTypeCampaign,
  measures,
  selectedMeasure1,
  selectedMeasure2,
  onToggleMeasure,
  slidesPerView,
  loading,
}) => {
  const { formatMessage } = useIntl();

  return (
    <div>
      <div className="card-title">
        <h5 className="mb-0">
          {formatMessage({ defaultMessage: "Tổng quan" })}
        </h5>
        <p className="text-muted mb-0">
          {formatMessage({
            defaultMessage:
              "Dữ liệu báo cáo được tự động cập nhật định kỳ 15 phút/lần tại các thời điểm: 00, 15, 30 và 45 phút mỗi giờ.",
          })}
        </p>
      </div>
      <div className="d-flex gap-3 flex-column" style={{ gap: "16px" }}>
        <div className="d-flex align-items-center">
          <span className="mr-4" style={{ minWidth: "fit-content" }}>
            {formatMessage({ defaultMessage: "Loại chiến dịch" })}
          </span>
          <div style={{ width: "200px" }}>
            <ReSelectStandalone
              options={TYPE_CAMPAIGN_OPTION}
              value={typeCampaign}
              onChange={onSelectTypeCampaign}
            />
          </div>
        </div>

        <p className="text-muted">
          {formatMessage({
            defaultMessage:
              "Hoạt động báo cáo sẽ bao gồm quảng cáo GMV Max đã tạo trên Trình quản lý Quảng cáo TikTok và Trung tâm Nhà bán hàng TikTok.",
          })}
        </p>

        <div>
          <MeasureSelector
            measures={measures}
            selectedMeasure1={selectedMeasure1}
            selectedMeasure2={selectedMeasure2}
            onToggleMeasure={onToggleMeasure}
            slidesPerView={slidesPerView}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export { AdsOverviewMetrics };
