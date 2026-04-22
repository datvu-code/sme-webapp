import React from "react";
import { useIntl } from "react-intl";
import { Field, useFormikContext } from "formik";
import EditableSection from "./EditableSection";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import styles from "../styles/EditCampaignPage.module.css";
import {
  EDIT_CAMPAIGN_SCRIPT,
  useEditCampaignScript,
} from "./EditCampaignScript";

const PromotionDaySchedule = () => {
  const { formatMessage } = useIntl();
  const {
    values,
    setFieldValue,
    errors,
    touched,
  } = useFormikContext();

  const scripts = useEditCampaignScript();
  const use_tiktok_shop_script =
    scripts[EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule];

  const hasError =
    errors[EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule];
  const isTouched =
    touched[EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule];

  return (
    <EditableSection>
      {({ editMode, exitEditMode }) => {
        if (!editMode) {
          return (
            <div>
              <p className={styles.scheduleTitle}>
                {formatMessage({ defaultMessage: "Lịch trình" })}
              </p>
              <p className={styles.scheduleDescription} style={{ marginBottom: 0 }}>
                {formatMessage({
                  defaultMessage:
                    "Sử dụng lịch ngày khuyến mãi của TikTok Shop ",
                })}{" "}
                {/* <span className={`${styles.textGreen} ${styles.scheduleLink}`}>
                  {formatMessage({
                    defaultMessage: "Xem thông tin chi tiết",
                  })}
                </span> */}
              </p>
            </div>
          );
        }

        return (
          <div>
            <p className={styles.scheduleTitle + " mb-3"}>
              {formatMessage({ defaultMessage: "Lịch trình" })}
            </p>

            <div className="d-flex align-items-center mb-3">
              <Field
                name={EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule}
              >
                {({ field, form }) => (
                  <Checkbox
                    field={field}
                    form={form}
                    inputProps={{
                      "aria-label": "checkbox",
                    }}
                    size="checkbox-md"
                    onChange={(e) => {
                      setFieldValue(
                        EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule,
                        !!e.target.checked
                      );
                    }}
                    isSelected={
                      values[
                        EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule
                      ]
                    }
                  />
                )}
              </Field>
              <label
                htmlFor={
                  EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule
                }
                className="mb-0"
                style={{
                  mariginBottom: 0,
                }}
              >
                {use_tiktok_shop_script.label}{" "}
                {/* <span
                  className={`${styles.textGreen} ${styles.scheduleLink}`}
                  style={{ cursor: "pointer" }}
                >
                  {formatMessage({
                    defaultMessage: "Xem thông tin chi tiết",
                  })}
                </span> */}
              </label>
            </div>

            {hasError && isTouched && (
              <div className="mt-2">
                <span className="text-danger" style={{ fontSize: 12 }}>
                  {errors[
                    EDIT_CAMPAIGN_SCRIPT.use_tiktok_shop_promotion_schedule
                  ]}
                </span>
              </div>
            )}
          </div>
        );
      }}
    </EditableSection>
  );
};

export { PromotionDaySchedule };
