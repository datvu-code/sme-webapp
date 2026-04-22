import React from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import styles from "../styles/EditCampaignPage.module.css";
import { useIntl } from "react-intl";
import { useFormikContext } from "formik";
import { EDIT_CAMPAIGN_SCRIPT } from "./EditCampaignScript";
import { formatNumberToCurrency } from "../../../../../utils";

const PlanCard = () => {
  const { formatMessage } = useIntl();
  const { values } = useFormikContext();

  const dailyBudget = values[EDIT_CAMPAIGN_SCRIPT.daily_budget];
  const roi_value = values[EDIT_CAMPAIGN_SCRIPT.target_roi];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Tóm tắt kế hoặc quảng cáo" })}
        </p>

        <div className={styles.planItem}>
          <p className={styles.planText}>
            {formatMessage({ defaultMessage: "Mục tiêu ROI :" })}
          </p>
          <p className={styles.planValue}>{roi_value}</p>
        </div>

        <div className={styles.planItem}>
          <p className={styles.planText}>
            {formatMessage({ defaultMessage: "Ngân sách hiện tại :" })}
          </p>
          <p className={styles.planValue}>
            {formatNumberToCurrency(dailyBudget) + " VNĐ"}
          </p>
        </div>
      </CardBody>
    </Card>
  );
};

export { PlanCard };
