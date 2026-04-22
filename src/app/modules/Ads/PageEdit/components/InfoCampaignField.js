import { Field } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import {
    Card,
    CardBody,
    InputVertical,
} from "../../../../../_metronic/_partials/controls";
import styles from "../styles/EditCampaignPage.module.css";
import {
    EDIT_CAMPAIGN_SCRIPT,
    useEditCampaignScript,
} from "./EditCampaignScript";

const InfoCampaignField = () => {
  const { formatMessage } = useIntl();
  const scripts = useEditCampaignScript();
  const name_script = scripts[EDIT_CAMPAIGN_SCRIPT.name];
  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Tên chiến dịch" })}
        </p>

        <div>
          <Field
            name={EDIT_CAMPAIGN_SCRIPT.name}
            component={InputVertical}
            placeholder={name_script.placeholder}
            customFeedbackLabel={" "}
          />
        </div>
      </CardBody>
    </Card>
  );
};

export { InfoCampaignField };

