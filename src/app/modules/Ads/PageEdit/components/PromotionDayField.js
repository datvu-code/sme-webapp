import { Field, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import {
  Card,
  CardBody,
} from "../../../../../_metronic/_partials/controls";
import { Switch } from "../../../../../_metronic/_partials/controls/forms/Switch";
import styles from "../styles/EditCampaignPage.module.css";
import {
  EDIT_CAMPAIGN_SCRIPT,
  useEditCampaignScript,
} from "./EditCampaignScript";
import { PromotionDaySchedule } from "./PromotionDaySchedule";
import { PromotionDayROITarget } from "./PromotionDayROITarget";
import { PromotionDayBudget } from "./PromotionDayBudget";

const PromotionDayField = () => {
  const { formatMessage } = useIntl();
  const { values } = useFormikContext();

  const scripts = useEditCampaignScript();
  const promotion_day_script = scripts[EDIT_CAMPAIGN_SCRIPT.set_promotion_day];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle} style={{ marginBottom: 0 }}>
          {formatMessage({ defaultMessage: "Ngày khuyến mãi" })}

          <span className={styles.tagSuccess}>
            {formatMessage({ defaultMessage: "Đề xuất" })}
          </span>
        </p>

        <div className={styles.subText}>
          {formatMessage({
            defaultMessage:
              "Tự động tối ưu hóa kế hoạch quảng cáo của bạn để có doanh thu gộp cao hơn trong những ngày khách hàng có ý định mua cao ở những khu vực nơi quảng cáo đang được phân phối tới. Khi ngày khuyến mãi đang hoạt động cho kế hoạch quảng cáo này, mọi mức bảo vệ ROI đủ điều kiện sẽ được tính dựa trên cài đặt ROI mục tiêu cho ngày khuyến mãi.",
          })}
        </div>

        <div className="d-flex align-items-center gap-2 mt-2">
          <Field name={EDIT_CAMPAIGN_SCRIPT.set_promotion_day}>
            {({ field, form, meta }) => {
              return <Switch field={field} form={form} meta={meta} />;
            }}
          </Field>

          <div className={styles.promotionDayLabel}>
            {promotion_day_script.label}
          </div>
        </div>

        {values[EDIT_CAMPAIGN_SCRIPT.set_promotion_day] && (
          <div className={styles.promotionDaySection}>
            <PromotionDaySchedule />
            <PromotionDayROITarget />
            <PromotionDayBudget />
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export { PromotionDayField };
