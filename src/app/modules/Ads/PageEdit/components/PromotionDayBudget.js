import { useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import NumberFormat from "react-number-format";
import { formatNumberToCurrency } from "../../../../../utils";
import {
  MAX_INCREASE_PERCENTAGE,
  MIN_INCREASE_PERCENTAGE,
} from "../../schemas";
import styles from "../styles/EditCampaignPage.module.css";
import EditableSection from "./EditableSection";
import { EDIT_CAMPAIGN_SCRIPT } from "./EditCampaignScript";
import { NumberInputWithControls } from "./NumberInputWithControls";

const PromotionDayBudget = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();

  const promotion_day_p_sc =
    EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_percentage;

  const dailyBudget = Number(values[EDIT_CAMPAIGN_SCRIPT.daily_budget]);
  const promotionDayIncreasePercentage = Number(
    values[EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_percentage]
  );
  const promotionDayIncreaseLimit = Number(
    values[EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_limit]
  );

  const increaseAmount = Math.round(
    (dailyBudget * promotionDayIncreasePercentage) / 100
  );
  const budgetLimit = dailyBudget + increaseAmount * promotionDayIncreaseLimit;

  return (
    <EditableSection>
      {({ editMode }) => {
        return (
          <div>
            <p className={styles.scheduleTitle}>
              {formatMessage({
                defaultMessage: "Ngân sách khuyến mãi",
              })}
            </p>
            {!editMode ? (
              <div className="d-flex" style={{ gap: 16, marginTop: 8 }}>
                <div>
                  <span className={styles.budgetText}>
                    {formatMessage({ defaultMessage: "Số tiền tăng:" })}{" "}
                  </span>
                  <span className={styles.budgetValue}>
                    {formatNumberToCurrency(increaseAmount, 0)} VND
                  </span>
                </div>

                <div>
                  <span className={styles.budgetText}>
                    {formatMessage({
                      defaultMessage: "Giới hạn tăng:",
                    })}{" "}
                  </span>
                  <span className={styles.budgetValue}>
                    {promotionDayIncreaseLimit} lần
                  </span>
                </div>

                <div>
                  <span className={styles.budgetText}>
                    {formatMessage({
                      defaultMessage: "Giới hạn ngân sách:",
                    })}{" "}
                  </span>
                  <span className={styles.budgetValue}>
                    {formatNumberToCurrency(budgetLimit, 0)} VND
                  </span>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.autoBudgetEditFields}>
                  <div className={styles.autoBudgetEditField}>
                    <div className={styles.autoBudgetEditFieldLabel}>
                      {formatMessage({
                        defaultMessage: "Phần trăm tăng",
                      })}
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
                            value={values[promotion_day_p_sc] || ""}
                            allowNegative={false}
                            onValueChange={(values) => {
                              const { floatValue } = values;
                              setFieldValue(
                                promotion_day_p_sc,
                                floatValue !== undefined ? floatValue : ""
                              );
                            }}
                            onBlur={() => {
                              const numValue = values[promotion_day_p_sc];
                              if (
                                numValue === "" ||
                                numValue === null ||
                                numValue === undefined ||
                                isNaN(numValue)
                              ) {
                                setFieldValue(
                                  promotion_day_p_sc,
                                  MIN_INCREASE_PERCENTAGE
                                );
                              } else {
                                const clampedValue = Math.max(
                                  MIN_INCREASE_PERCENTAGE,
                                  Math.min(MAX_INCREASE_PERCENTAGE, numValue)
                                );
                                setFieldValue(promotion_day_p_sc, clampedValue);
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
                      fieldName={
                        EDIT_CAMPAIGN_SCRIPT.promotion_day_increase_limit
                      }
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
        );
      }}
    </EditableSection>
  );
};

export { PromotionDayBudget };
