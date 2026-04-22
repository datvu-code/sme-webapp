import Card from "@/ui/common/Card";
import clsx from "clsx";
import React, { useMemo } from "react";
import { Accordion } from "react-bootstrap";
import { RuleStatusTag } from "../RuleStatusTag";
import { ConditionRow } from "./ConditionRow";
import { CustomToggle } from "./DrawerCustomToggle";
import {
  formatEvidenceMetricDisplay,
  getApplyStatusDisplay,
  getExecutionActions,
  getGroupOperatorText,
} from "./HistoryHelper";
import { SharedApplyTimeCheckCard } from "./SharedApplyTimeCheckCard";
import {
  APPLY_STATUS_TYPE,
  SYNC_CAMPAIGN_ERROR,
} from "../../constants/historyConstant";
import { useHistoryDrawerConditionSelection } from "../../hooks";
import {
  generateFixConfirmText,
  generateMetricConfirmText,
} from "../../../../utils/conditionUtils";
import {
  COMPARE_TYPE,
  compareOperatorTypeOptions,
  compareTimeTypeOptions,
  compareUnitTypeOptions,
  metricNameTypeOptions,
  objectTypeOptions,
} from "../../../constants/AdsRuleConstant";

const HistoryDrawerConditionalConfig = ({ applyHistory }) => {
  const { group_auto_condition = [] } = applyHistory || {};
  const isSkipSyncCampaignError =
    applyHistory?.reason_skip === SYNC_CAMPAIGN_ERROR;

  const {
    conditionRows,
    selectedConditionRow,
    selectedRawData,
    criteriaExpanded,
    setCriteriaExpanded,
    handleRowClick,
    getLabelCondTime,
    getCondTime,
  } = useHistoryDrawerConditionSelection({
    groupItems: group_auto_condition,
    record: applyHistory,
  });

  const conditionOptions = useMemo(
    () => ({
      objectOptions: objectTypeOptions,
      metricNameOptions: metricNameTypeOptions,
      compareTimeOptions: compareTimeTypeOptions,
      compareOperatorOptions: compareOperatorTypeOptions,
      compareUnitOptions: compareUnitTypeOptions,
    }),
    []
  );
  const validateExecuteTime = selectedRawData?.evidence?.validate_execute_time;
  const isApplyTimePassed = validateExecuteTime !== false;
  const executionActions = useMemo(() => {
    return getExecutionActions(selectedRawData);
  }, [selectedRawData]);

  const shouldShowExecutionActions = useMemo(() => {
    if (validateExecuteTime === false) {
      return false;
    }
    const conditions = selectedRawData?.conditions || [];
    return conditions.some(
      (item) => item?.apply_status === APPLY_STATUS_TYPE.CONDITION_PASS
    );
  }, [validateExecuteTime, selectedRawData]);

  if (!conditionRows.length) {
    return null;
  }

  return (
    <Accordion>
      <Card className="tw-border tw-border-gray-200 tw-bg-white">
        <CustomToggle
          eventKey="conditional-config"
          title="Cấu hình điều chỉnh theo điều kiện"
        />

        <Accordion.Collapse eventKey="conditional-config">
          <div className="tw-pt-4 tw-space-y-5">
            <div className="tw-space-y-3">
              {conditionRows.map((row) => (
                <ConditionRow
                  key={row.key}
                  row={row}
                  isSelected={selectedConditionRow?.key === row.key}
                  onRowClick={handleRowClick}
                  disabledOverride={
                    row?.status === APPLY_STATUS_TYPE.SKIP
                      ? !isSkipSyncCampaignError
                      : undefined
                  }
                />
              ))}
            </div>

            {selectedRawData && (
              <>
                <SharedApplyTimeCheckCard
                  selectedRawData={selectedRawData}
                  getLabelCondTime={getLabelCondTime}
                  getCondTime={getCondTime}
                  criteriaExpanded={criteriaExpanded}
                  setCriteriaExpanded={setCriteriaExpanded}
                />

                {isApplyTimePassed && (
                  <Card className="tw-border tw-border-gray-200 tw-bg-white">
                    <div className="tw-flex tw-items-center tw-justify-between tw-mb-4">
                      <p className="tw-font-semibold tw-mb-0 tw-text-base">
                        Kiểm tra điều kiện áp dụng
                      </p>

                      <RuleStatusTag color="purple">
                        {getGroupOperatorText(selectedRawData?.group_operator)}
                      </RuleStatusTag>
                    </div>
                    <div className="tw-overflow-hidden tw-rounded-lg tw-border tw-border-gray-100 tw-bg-white">
                      <div className="tw-grid tw-grid-cols-3 tw-gap-2 tw-bg-gray-100 tw-px-4 tw-py-3 tw-text-xs tw-font-medium tw-text-gray-500">
                        <span className="tw-text-left">Thiết lập</span>
                        <span className="tw-text-center">Thực tế</span>
                        <span className="tw-text-right">Kiểm tra</span>
                      </div>

                      <div className="tw-max-h-52 tw-overflow-y-auto">
                        {(selectedRawData?.conditions || []).map(
                          (item, index) => {
                            const statusDisplay = getApplyStatusDisplay(
                              item?.apply_status
                            );

                            const conditionConfirmText =
                              item?.compare_type === COMPARE_TYPE.FIX
                                ? generateFixConfirmText(
                                    item,
                                    conditionOptions,
                                    false
                                  )
                                : generateMetricConfirmText(
                                    item,
                                    conditionOptions,
                                    false
                                  );

                            return (
                              <div
                                key={item?.id ?? index}
                                className="tw-grid tw-grid-cols-3 tw-gap-2 tw-border-b tw-border-gray-100 tw-px-4 tw-py-3 tw-text-sm tw-leading-snug tw-text-gray-900 last:tw-border-b-0"
                              >
                                <span className="tw-text-left">
                                  <div className="tw-flex tw-flex-col tw-gap-1">
                                    {conditionConfirmText && (
                                      <span className="tw-text-xs tw-text-gray-500 tw-leading-snug">
                                        {conditionConfirmText}
                                      </span>
                                    )}
                                  </div>
                                </span>
                                <span className="tw-text-center tw-whitespace-pre-line">
                                  {formatEvidenceMetricDisplay(
                                    selectedRawData?.evidence_metric
                                  )}
                                </span>
                                {statusDisplay && (
                                  <span
                                    className={clsx(
                                      "tw-text-right tw-font-medium",
                                      statusDisplay.className
                                    )}
                                  >
                                    {statusDisplay.text}
                                  </span>
                                )}
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </Card>
                )}

                {shouldShowExecutionActions && (
                  <Card className="tw-border tw-border-gray-200 tw-bg-white">
                    <p className="tw-font-semibold tw-mb-4 tw-text-base">
                      Hành động thực thi
                    </p>

                    <div className="tw-overflow-hidden tw-rounded-lg tw-border tw-border-gray-100 tw-bg-white">
                      <div className="tw-grid tw-grid-cols-4 tw-gap-2 tw-bg-gray-100 tw-px-4 tw-py-3 tw-text-xs tw-font-medium tw-text-gray-500">
                        <span className="tw-text-left">Đối tượng</span>
                        <span className="tw-text-center">Giá trị cũ</span>
                        <span className="tw-text-center">Thay đổi</span>
                        <span className="tw-text-right">Giá trị mới</span>
                      </div>

                      <div className="tw-max-h-52 tw-overflow-y-auto">
                        {executionActions.map((row, index) => (
                          <div
                            key={`${row.key}-${index}`}
                            className="tw-grid tw-grid-cols-4 tw-gap-2 tw-border-b tw-border-gray-100 tw-px-4 tw-py-3 tw-text-sm tw-leading-snug tw-text-gray-900 last:tw-border-b-0"
                          >
                            <span className="tw-text-left">{row.label}</span>
                            <span className="tw-text-center tw-text-gray-500">
                              {row.oldValue}
                            </span>
                            <span className="tw-text-center">
                              {row.changeValue}
                            </span>
                            <span className="tw-text-right tw-font-bold tw-text-green-600">
                              {row.newValue}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}
              </>
            )}
          </div>
        </Accordion.Collapse>
      </Card>
    </Accordion>
  );
};

export { HistoryDrawerConditionalConfig };
