import React from "react";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { SlidersIcon } from "../../../icons";
import style from "../../styles/MutationAdsRuleForm.module.css";
import { ADS_RULE_SCRIPT, useAdsRuleScript } from "../AdsRuleScript";
import { Field, useFormikContext } from "formik";
import { Switch } from "../../../../../../_metronic/_partials/controls/forms/Switch";
import { Collapse as BsCollapse } from "react-bootstrap";
import { ConditionalAdjustmentConfigList } from "./ConditionalAdjustmentConfigList";

const ConditionalAdjustmentConfigSection = () => {
  const { formatMessage } = useIntl();
  const scripts = useAdsRuleScript();
  const { values } = useFormikContext();
  const script_conditional_adjustment =
    scripts[ADS_RULE_SCRIPT.conditional_adjustment_config];

  const isConditionalEnabledTitle = values[
    ADS_RULE_SCRIPT.conditional_adjustment_config
  ]
    ? formatMessage({ defaultMessage: "Đang bật" })
    : formatMessage({ defaultMessage: "Đang tắt" });

  return (
    <Card>
      <CardBody>
        <div className={style.sectionHeader}>
          <div className={style.sectionTitle}>
            <SlidersIcon className="text-primary mr-2" />
            <p className={style.sectionTitleText}>
              {script_conditional_adjustment.label}
            </p>
          </div>
          <div className="d-flex align-items-center">
            <label className="mr-2 mb-0">{isConditionalEnabledTitle}</label>
            <Field
              name={script_conditional_adjustment.name}
              component={Switch}
            />
          </div>
        </div>

        <div className="mt-2">
          <p className="text-muted mb-0">
            {formatMessage({
              defaultMessage:
                "Tự động điều chỉnh chiến dịch khi các điều kiện về hiệu suất được thỏa mãn",
            })}
          </p>
        </div>
        <BsCollapse in={values[script_conditional_adjustment.name]}>
          <div className="mt-4">
            <ConditionalAdjustmentConfigList />
          </div>
        </BsCollapse>
      </CardBody>
    </Card>
  );
};

export { ConditionalAdjustmentConfigSection };
