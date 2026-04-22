import { Field, useFormikContext } from "formik";
import React, { useState } from "react";
import { useIntl } from "react-intl";
import {
  Card,
  CardBody,
  InputVertical,
} from "../../../../../_metronic/_partials/controls";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import styles from "../styles/EditCampaignPage.module.css";
import {
  EDIT_CAMPAIGN_SCRIPT,
  useEditCampaignScript,
} from "./EditCampaignScript";
import { EditIcon, InfoOulineIcon, ArrowUp, InfoIcon } from "../../icons";
import { ConfirmDisableAutoBudgetModal } from "./ConfirmDisableAutoBudgetModal";
import { Switch } from "../../../../../_metronic/_partials/controls/forms/Switch";
import { formatNumberToCurrency } from "../../../../../utils";
import { NumberInputWithControls } from "./NumberInputWithControls";
import NumberFormat from "react-number-format";
import {
  MAX_INCREASE_PERCENTAGE,
  MIN_INCREASE_PERCENTAGE,
} from "../../schemas";
import { OBJECT_CAMPAIGN_TYPE_LIVE } from "../../constants";

const AutoBudgetInfo = ({
  formatMessage,
  increaseAmountValue,
  increaseLimitValue,
  budgetLimitValue,
}) => (
  <>
    <div className={styles.autoBudgetInfoItem}>
      <span className={styles.autoBudgetInfoLabel}>
        {formatMessage({ defaultMessage: "Số tiền tăng:" })}
      </span>
      <span className={styles.autoBudgetInfoValue}>
        {formatMessage(
          { defaultMessage: "{amount} VND" },
          { amount: formatNumberToCurrency(increaseAmountValue, 0) }
        )}
      </span>
    </div>
    <div className={styles.autoBudgetInfoItem}>
      <span className={styles.autoBudgetInfoLabel}>
        {formatMessage({ defaultMessage: "Giới hạn tăng:" })}
      </span>
      <span className={styles.autoBudgetInfoValue}>
        {formatMessage(
          { defaultMessage: "{limit} lần" },
          { limit: increaseLimitValue }
        )}
      </span>
    </div>
    <div className={styles.autoBudgetInfoItem}>
      <span className={styles.autoBudgetInfoLabel}>
        {formatMessage({
          defaultMessage: "Giới hạn ngân sách:",
        })}
      </span>
      <span className={styles.autoBudgetInfoValue}>
        {formatMessage(
          { defaultMessage: "{amount} VND" },
          { amount: formatNumberToCurrency(budgetLimitValue, 0) }
        )}
        <OverlayTrigger
          placement="top"
          overlay={
            <Tooltip
              style={{
                maxWidth: "200px",
                wordWrap: "break-word",
                whiteSpace: "normal",
              }}
              id="budget-limit-tooltip"
            >
              {formatMessage({
                defaultMessage:
                  "Giới hạn trong ngày của kế hoạch quảng cáo có thể thay đổi tùy thuộc vào ngày hoặc bất kỳ chỉnh sửa nào. Kiểm tra Tóm tắt kế hoạch quảng cáo ở góc trên cùng bên phải để biết thông tin cập nhật mới nhất.",
              })}
            </Tooltip>
          }
        >
          <span className={styles.autoBudgetInfoIcon}>
            <InfoOulineIcon />
          </span>
        </OverlayTrigger>
      </span>
    </div>
  </>
);

const BudgetField = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();
  const scripts = useEditCampaignScript();

  const target_roi_script = scripts[EDIT_CAMPAIGN_SCRIPT.target_roi];
  const daily_budget_script = scripts[EDIT_CAMPAIGN_SCRIPT.daily_budget];
  const auto_budget_increase_script =
    scripts[EDIT_CAMPAIGN_SCRIPT.auto_budget_increase];

  // Check if campaign type is Live
  const isLiveCampaign =
    values[EDIT_CAMPAIGN_SCRIPT.objective_type] === OBJECT_CAMPAIGN_TYPE_LIVE;
  const targetRoiLabel = isLiveCampaign
    ? formatMessage({ defaultMessage: "Mục tiêu ROI của phiên LIVE" })
    : target_roi_script.label;

  const isAutoBudgetEnabled = values[EDIT_CAMPAIGN_SCRIPT.auto_budget_increase];
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const dailyBudget = Number(values[EDIT_CAMPAIGN_SCRIPT.daily_budget]);
  const increasePercentage = values[EDIT_CAMPAIGN_SCRIPT.increase_percentage];
  const increaseLimit = values[EDIT_CAMPAIGN_SCRIPT.increase_limit];

  const increaseAmount = Math.round((dailyBudget * increasePercentage) / 100);
  const budgetLimit = dailyBudget + increaseAmount * increaseLimit;
  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Tối ưu hóa và ngân sách" })}
        </p>

        <div className={styles.optimizeSection}>
          <div className={styles.optimizeSectionTitle}>
            {formatMessage({ defaultMessage: "Mục tiêu tối ưu hóa" })}
          </div>

          <div className={styles.optimizeInfoBox}>
            <InfoIcon className={styles.optimizeInfoIcon} />
            <div className={styles.optimizeInfoText}>
              {formatMessage({
                defaultMessage:
                  "Kế hoạch quảng cáo của bạn đủ điều kiện được bảo vệ ROI. Bạn sẽ nhận được tín dụng quảng cáo nếu không đạt 90% ROI mục tiêu và kế hoạch quảng cáo của bạn đáp ứng các tiêu chí khác.",
              })}
              {/* <a
                href="https://example.com/optimize-info"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.optimizeInfoLink}
              >
                {formatMessage({ defaultMessage: "Xem chi tiết" })}
              </a> */}
            </div>
          </div>

          <div>
            <div className={styles.optimizeSubTitle}>
              {formatMessage({ defaultMessage: "Doanh thu gộp" })}
            </div>
            <div className={styles.subText}>
              {formatMessage({
                defaultMessage:
                  "Tăng tối đa doanh thu gộp, đồng thời đạt mục tiêu lợi nhuận đầu tư (ROI).",
              })}
            </div>
          </div>
        </div>

        <div className={styles.fieldForm}>
          <label className={styles.fieldLabel}>{targetRoiLabel}</label>
          <div>
            <Field
              name={EDIT_CAMPAIGN_SCRIPT.target_roi}
              component={InputVertical}
              placeholder={target_roi_script.placeholder}
              customFeedbackLabel={" "}
              type="number"
              disabled={target_roi_script.disable}
              min={0.1}
              max={20}
              decimalScale={1}
              thousandSeparator={false}
            />
          </div>
        </div>

        <div className={styles.fieldForm}>
          <label className={styles.fieldLabel}>
            {daily_budget_script.label}
          </label>
          <div>
            <Field
              name={EDIT_CAMPAIGN_SCRIPT.daily_budget}
              component={InputVertical}
              placeholder={daily_budget_script.placeholder}
              customFeedbackLabel={" "}
              addOnRight={"VND"}
              type="number"
              isCampaign={true}
            />
          </div>
        </div>

        <div className={styles.fieldForm}>
          <div className={styles.autoBudgetSection}>
            <div className={styles.autoBudgetSwitch}>
              <Field name={EDIT_CAMPAIGN_SCRIPT.auto_budget_increase}>
                {({ field, form, meta }) => {
                  const isChecked = field.value;

                  const handleToggle = () => {
                    if (isChecked) {
                      form.setFieldValue(field.name, true);
                      setShowConfirmModal(true);
                    }
                  };

                  return (
                    <Switch
                      field={field}
                      form={form}
                      meta={meta}
                      checked={isChecked}
                      onChangeState={handleToggle}
                    />
                  );
                }}
              </Field>

              <div className={styles.autoBudgetTitle}>
                {auto_budget_increase_script.label}
                <OverlayTrigger
                  placement="top"
                  overlay={
                    <Tooltip
                      style={{
                        maxWidth: "200px",
                        wordWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                      id="auto-budget-tooltip"
                    >
                      {auto_budget_increase_script.placeholder}
                    </Tooltip>
                  }
                >
                  <span className={styles.autoBudgetLink}>
                    {formatMessage({ defaultMessage: "Xem chi tiết" })}
                  </span>
                </OverlayTrigger>
              </div>
            </div>

            <div className={styles.subText}>
              {formatMessage({
                defaultMessage:
                  "Cho phép tự động tăng ngân sách hằng ngày để tối ưu hóa kế hoạch quảng cáo nhằm đạt doanh thu gộp cao hơn khi đạt được mục tiêu ROI và ngân sách của bạn sắp hết.",
              })}
            </div>

            {isAutoBudgetEnabled && (
              <div className={styles.autoBudgetInfoBox}>
                <div
                  className={styles.autoBudgetToggleIcon}
                  onClick={() => setIsEditMode(!isEditMode)}
                >
                  {isEditMode ? <ArrowUp /> : <EditIcon />}
                </div>

                {!isEditMode ? (
                  <AutoBudgetInfo
                    formatMessage={formatMessage}
                    increaseAmountValue={increaseAmount}
                    increaseLimitValue={increaseLimit}
                    budgetLimitValue={budgetLimit}
                  />
                ) : (
                  <>
                    <div className={styles.autoBudgetEditFields}>
                      <div className={styles.autoBudgetEditField}>
                        <div className={styles.autoBudgetEditFieldLabel}>
                          {formatMessage({ defaultMessage: "Phần trăm tăng" })}
                        </div>
                        <div className={styles.subText}>
                          {formatMessage({
                            defaultMessage: "Nhập một số từ 50 đến 300",
                          })}
                        </div>
                        <div className={styles.autoBudgetEditInputWrapper}>
                          <div className="form-group w-100">
                            <div className="input-group">
                              <NumberFormat
                                className={`form-control no-spinner`}
                                thousandSeparator={true}
                                decimalScale={0}
                                value={
                                  values[
                                    EDIT_CAMPAIGN_SCRIPT.increase_percentage
                                  ] || ""
                                }
                                allowNegative={false}
                                onValueChange={(values) => {
                                  const { floatValue } = values;
                                  setFieldValue(
                                    EDIT_CAMPAIGN_SCRIPT.increase_percentage,
                                    floatValue !== undefined ? floatValue : ""
                                  );
                                }}
                                onBlur={() => {
                                  const numValue =
                                    values[
                                      EDIT_CAMPAIGN_SCRIPT.increase_percentage
                                    ];
                                  if (
                                    numValue === "" ||
                                    numValue === null ||
                                    numValue === undefined ||
                                    isNaN(numValue)
                                  ) {
                                    setFieldValue(
                                      EDIT_CAMPAIGN_SCRIPT.increase_percentage,
                                      MIN_INCREASE_PERCENTAGE
                                    );
                                  } else {
                                    const clampedValue = Math.max(
                                      MIN_INCREASE_PERCENTAGE,
                                      Math.min(
                                        MAX_INCREASE_PERCENTAGE,
                                        numValue
                                      )
                                    );
                                    setFieldValue(
                                      EDIT_CAMPAIGN_SCRIPT.increase_percentage,
                                      clampedValue
                                    );
                                  }
                                }}
                              />
                              <div className="input-group-append">
                                <span className="input-group-text">%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className={styles.autoBudgetEditField}>
                        <div className={styles.autoBudgetEditFieldLabel}>
                          {formatMessage({ defaultMessage: "Giới hạn tăng" })}
                        </div>
                        <div className={styles.subText}>
                          {formatMessage({
                            defaultMessage: "Nhập một số từ 1 đến 10",
                          })}
                        </div>
                        <NumberInputWithControls
                          fieldName={EDIT_CAMPAIGN_SCRIPT.increase_limit}
                          min={1}
                          max={10}
                        />
                      </div>
                    </div>
                    <div className={styles.subText}>
                      {formatMessage(
                        {
                          defaultMessage:
                            "Ngân sách hàng ngày hôm nay là {dailyBudget} VND. Ngân sách của bạn sẽ tăng lên đến {budgetLimit} VND.",
                        },
                        {
                          dailyBudget: formatNumberToCurrency(dailyBudget, 0),
                          budgetLimit: formatNumberToCurrency(budgetLimit, 0),
                        }
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </CardBody>
      <ConfirmDisableAutoBudgetModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={() => {
          setFieldValue(EDIT_CAMPAIGN_SCRIPT.auto_budget_increase, false);
          setShowConfirmModal(false);
        }}
      />
    </Card>
  );
};

export { BudgetField };
