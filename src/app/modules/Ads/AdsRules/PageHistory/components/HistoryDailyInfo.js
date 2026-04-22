import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import { InfoOulineIcon } from "../../../icons";
import { useSummaryApplyHistory } from "../hooks";

const HistoryDailyInfo = ({ payload }) => {
  const { formatMessage } = useIntl();

  const {
    totalExecutions,
    totalFail,
    totalSkip,
    totalSuccess,
    totalDisableRule,
    loading,
  } = useSummaryApplyHistory({ payload });

  const totalToday = Number(totalExecutions);

  const items = [
    {
      label: <FormattedMessage defaultMessage="Đã thực thi" />,
      value: totalSuccess,
      color: "tw-text-green-600",
      tooltip: (
        <FormattedMessage defaultMessage="Thỏa mãn điều kiện và đã đồng bộ thay đổi lên sàn thành công." />
      ),
    },
    {
      label: <FormattedMessage defaultMessage="Không thoả mãn điều kiện" />,
      value: totalFail,
      color: "tw-text-gray-500",
      tooltip: (
        <FormattedMessage defaultMessage="Không thỏa mãn điều kiện thiết lập nên không thực hiện điều chỉnh." />
      ),
    },
    {
      label: <FormattedMessage defaultMessage="Bị bỏ qua" />,
      value: totalSkip,
      color: "tw-text-black",
      tooltip: (
        <FormattedMessage defaultMessage="Dữ liệu bị lệch so với sàn quá 15 phút 15 giây (đã thử tải lại 3 lần) hoặc lỗi tải chiến dịch 3 liên tiếp hoặc đồng bộ lỗi quy tắc 3 lần liên tiếp. Hệ thống tạm bỏ qua lần thực thi này để đảm bảo an toàn." />
      ),
    },
    {
      label: <FormattedMessage defaultMessage="Tắt quy tắc: " />,
      value: totalDisableRule,
      color: "tw-text-red-500",
      tooltip: (
        <FormattedMessage defaultMessage="Tải dữ liệu báo cáo lỗi 3 lần liên tiếp hoặc đồng bộ quy tắc bị lỗi 3 lần liên tiếp" />
      ),
    },
  ];

  return (
    <div className="tw-mb-4">
      <h2 className="tw-text-lg tw-font-bold tw-mb-2">
        {formatMessage({ defaultMessage: "Lịch sử thực thi quy tắc" })}
      </h2>
      <div className="tw-flex tw-items-center">
        <span className="tw-mr-7 text-muted">
          {formatMessage({ defaultMessage: "Tổng số lần thực thi:" })}{" "}
          <span className="tw-text-black">
            {loading ? <Skeleton width={40} height={18} /> : totalToday}
          </span>
        </span>

        <div className="tw-flex tw-gap-4 tw-items-center">
          {items.map((item, index) => (
            <div key={index} className={`text-muted`}>
              <span className="tw-inline-flex tw-items-center">
                <span>{item.label}</span>
                {!!item.tooltip && (
                  <OverlayTrigger
                    overlay={
                      <Tooltip
                        style={{
                          maxWidth: "200px",
                          wordWrap: "break-word",
                          whiteSpace: "normal",
                        }}
                      >
                        {item.tooltip}
                      </Tooltip>
                    }
                  >
                    <span
                      className="tw-ml-1 tw-inline-flex tw-items-center"
                      style={{ cursor: "pointer" }}
                    >
                      <InfoOulineIcon className="tw-text-gray-500" />
                    </span>
                  </OverlayTrigger>
                )}
                {":"}
                <span className={`${item.color} tw-mx-1`}>
                  {loading ? <Skeleton width={20} height={16} /> : item.value}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export { HistoryDailyInfo };
