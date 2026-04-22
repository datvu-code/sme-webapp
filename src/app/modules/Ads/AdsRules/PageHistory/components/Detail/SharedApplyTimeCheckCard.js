import Card from "@/ui/common/Card";
import React, { useMemo } from "react";
import { RuleStatusTag } from "../RuleStatusTag";
import { CriteriaPillGroup } from "./CriteriaPillGroup";
import { getAutoConfigTimeCriteria } from "./HistoryHelper";
import { SPECIFIED_DAY } from "../../constants";

const SharedApplyTimeCheckCard = ({
  selectedRawData,
  getLabelCondTime,
  getCondTime,
  criteriaExpanded,
  setCriteriaExpanded,
}) => {
  const autoConfigTimeCriteria = useMemo(
    () => getAutoConfigTimeCriteria(selectedRawData),
    [selectedRawData]
  );

  const hasAnyAutoConfigCriteria = Boolean(
    autoConfigTimeCriteria?.monthItems?.length > 0 ||
      autoConfigTimeCriteria?.weekdayItems?.length > 0 ||
      autoConfigTimeCriteria?.dayItems?.length > 0 ||
      autoConfigTimeCriteria?.hourItems?.length > 0 ||
      autoConfigTimeCriteria?.condTimeItems?.length > 0
  );

  const validateExecuteTime = selectedRawData?.evidence?.validate_execute_time;
  const evidenceTag =
    typeof validateExecuteTime === "boolean" ? (
      <RuleStatusTag color={validateExecuteTime ? "green" : "red"}>
        {validateExecuteTime ? "Thỏa mãn điều kiện" : "Không thỏa mãn điều kiện"}
      </RuleStatusTag>
    ) : null;

  return (
    <Card className="tw-border tw-border-gray-200 tw-bg-white">
      <div className="tw-flex tw-items-center tw-justify-between tw-mb-4">
        <p className="tw-font-semibold tw-mb-0 tw-text-base">Kiểm tra thời điểm áp dụng</p>

        <div className="tw-flex tw-items-center tw-gap-2">{evidenceTag}</div>
      </div>

      <div className="tw-grid tw-gap-y-2" style={{ gridTemplateColumns: "150px 1fr" }}>
        <span className="tw-text-gray-500">Thời điểm thiết lập</span>
        <span className="tw-font-medium">{getLabelCondTime}</span>

        {hasAnyAutoConfigCriteria && (
          <>
            <span className="tw-text-gray-500">
              {selectedRawData?.cond_time_type === SPECIFIED_DAY
                ? "Chi tiết"
                : "Ngoại trừ"}
            </span>
            <div
              className="tw-grid tw-gap-y-2"
              style={{ gridTemplateColumns: "60px 1fr", alignItems: "center" }}
            >
              {autoConfigTimeCriteria?.monthItems?.length > 0 && (
                <>
                  <span className="tw-text-gray-500">
                    {autoConfigTimeCriteria?.monthLabel || "Tháng"}
                  </span>
                  <CriteriaPillGroup
                    items={autoConfigTimeCriteria.monthItems}
                    expandedKey="months"
                    criteriaExpanded={criteriaExpanded}
                    setCriteriaExpanded={setCriteriaExpanded}
                  />
                </>
              )}

              {autoConfigTimeCriteria?.weekdayItems?.length > 0 && (
                <>
                  <span className="tw-text-gray-500">Thứ</span>
                  <CriteriaPillGroup
                    items={autoConfigTimeCriteria.weekdayItems}
                    expandedKey="weekdays"
                    criteriaExpanded={criteriaExpanded}
                    setCriteriaExpanded={setCriteriaExpanded}
                  />
                </>
              )}

              {autoConfigTimeCriteria?.dayItems?.length > 0 && (
                <>
                  <span className="tw-text-gray-500">Ngày</span>
                  <CriteriaPillGroup
                    items={autoConfigTimeCriteria.dayItems}
                    expandedKey="dates"
                    criteriaExpanded={criteriaExpanded}
                    setCriteriaExpanded={setCriteriaExpanded}
                  />
                </>
              )}

              {autoConfigTimeCriteria?.hourItems?.length > 0 && (
                <>
                  <span className="tw-text-gray-500">Khung giờ</span>
                  <CriteriaPillGroup
                    items={autoConfigTimeCriteria.hourItems}
                    expandedKey="hours"
                    criteriaExpanded={criteriaExpanded}
                    setCriteriaExpanded={setCriteriaExpanded}
                  />
                </>
              )}

              {autoConfigTimeCriteria?.condTimeItems?.length > 0 && (
                <>
                  <span className="tw-text-gray-500">Giờ</span>
                  <CriteriaPillGroup
                    items={autoConfigTimeCriteria.condTimeItems}
                    expandedKey="condTime"
                    criteriaExpanded={criteriaExpanded}
                    setCriteriaExpanded={setCriteriaExpanded}
                  />
                </>
              )}
            </div>
          </>
        )}

        <span className="tw-text-gray-500">Thời điểm kiểm tra</span>
        <span className="tw-font-medium">{getCondTime}</span>
      </div>
    </Card>
  );
};

export { SharedApplyTimeCheckCard };
