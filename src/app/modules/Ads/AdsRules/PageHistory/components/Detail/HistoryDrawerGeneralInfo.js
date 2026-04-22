import React from "react";
import Card from "@/ui/common/Card";
import { useIntl } from "react-intl";
import {
  formatDateByPattern,
  formatDelayTime,
} from "../../../../utils/dateUtils";

const FORMAT = "DD/MM/YYYY HH:mm";

const HistoryDrawerGeneralInfo = ({ applyHistory }) => {
  const { formatMessage } = useIntl();

  const {
    campaign_name,
    apply_time,
    delay_time,
    run_time,
    rule_name
  } = applyHistory;

  const delayTimeText = formatDelayTime(delay_time);

  return (
    <Card
      overFlowX={false}
      className="tw-border tw-border-gray-200 tw-bg-white"
    >
      <p className="tw-font-semibold fs-16 tw-mb-4">
        {formatMessage({
          defaultMessage: "Thông tin chung",
        })}
      </p>

      <div className="tw-grid tw-grid-cols-2 tw-gap-y-3 tw-text-sm">
        <div>
          <p className="tw-text-[12px] tw-text-gray-500 tw-mb-0">
            {formatMessage({ defaultMessage: "Tên quy tắc" })}
          </p>
          <p className="tw-text-[14px] tw-font-medium tw-mt-1 tw-mb-0">{rule_name || "--"}</p>
        </div>

        <div className="tw-text-right">
          <p className="tw-text-[12px] tw-text-gray-500 tw-mb-0">
            {formatMessage({ defaultMessage: "Thời gian thực thi" })}
          </p>
          <p className="tw-text-[14px] tw-font-medium tw-mt-1 tw-mb-0">
            {formatDateByPattern(run_time, FORMAT) || "--"}
          </p>

          {Number(delay_time) > 0 && (
            <p className="tw-text-[12px] tw-text-yellow-600 tw-mt-1 tw-mb-0">{delayTimeText}</p>
          )}

          <p className="tw-text-[11px] tw-text-gray-500 tw-mt-1 tw-mb-0">
            {formatMessage(
              { defaultMessage: "(Dự kiến thực thi: {time})" },
              {
                time: formatDateByPattern(apply_time, FORMAT) || "--",
              },
            )}
          </p>
        </div>

        <div>
          <p className="tw-text-[12px] tw-text-gray-500 tw-mb-0">
            {formatMessage({ defaultMessage: "Chiến dịch áp dụng" })}
          </p>
          <p className="tw-text-[14px] tw-font-medium tw-mt-1 tw-mb-0">
            {campaign_name ?? "--"}
          </p>
        </div>
      </div>
    </Card>
  );
};

export { HistoryDrawerGeneralInfo };
