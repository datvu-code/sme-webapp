import React from "react";
import { useIntl } from "react-intl";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSummaryHistorySyncCampaignByDate } from "../hooks";
import { todayRange, formatDateRangeWithTime } from "../utils/dateUtils";

const DetailSection = () => {
  const { formatMessage } = useIntl();
  const [startDate, endDate] = todayRange();
  const rangeTime = formatDateRangeWithTime([startDate, endDate]);
  const {
    totalCampaign,
    totalAuto,
    totalManual,
    totalSyncSlower,
    loading,
  } = useSummaryHistorySyncCampaignByDate(rangeTime);

  return (
    <div className="">
      <div className="d-flex">
        <div className="mr-4">
          {loading ? (
            <Skeleton width={250} height={20} />
          ) : (
            formatMessage(
              { defaultMessage: "Tổng số lần điều chỉnh hôm nay: {count}" },
              { count: totalCampaign },
            )
          )}
        </div>
        <div>
          <div className="d-flex align-items-center">
            <div className="d-flex align-items-center mr-3">
              <span
                className="mr-2"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: "#1890ff",
                }}
              />
              <span>
                <span className="text-muted">
                  {formatMessage({ defaultMessage: "Thủ công:" })}
                </span>{" "}
                <strong>
                  {loading ? (
                    <Skeleton width={30} height={16} inline />
                  ) : (
                    totalManual
                  )}
                </strong>
              </span>
            </div>
            <div className="d-flex align-items-center">
              <span
                className="mr-2"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: "#4ec368",
                }}
              />

              <span>
                <span className="text-muted">
                  {formatMessage({ defaultMessage: "Tự động:" })}
                </span>{" "}
                <strong>
                  {loading ? (
                    <Skeleton width={30} height={16} inline />
                  ) : (
                    totalAuto
                  )}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2">
        {loading ? (
          <Skeleton width={400} height={20} />
        ) : (
          formatMessage(
            {
              defaultMessage:
                "Số chiến dịch bị đồng bộ chậm so với thời gian dự kiến: {count}",
            },
            { count: totalSyncSlower },
          )
        )}
      </div>
    </div>
  );
};

export { DetailSection };
