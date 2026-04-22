import { Field, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import {
  Card,
  CardBody,
  InputVertical,
} from "../../../../../../_metronic/_partials/controls";
import { Switch } from "../../../../../../_metronic/_partials/controls/forms/Switch";
import { FileTextIcon } from "../../../icons";
import { ADS_RULE_CONSTANT } from "../../constants";
import style from "../../styles/MutationAdsRuleForm.module.css";
import { ADS_RULE_SCRIPT, useAdsRuleScript } from "../AdsRuleScript";

const RuleInfoSection = () => {
  const { formatMessage } = useIntl();
  const scripts = useAdsRuleScript();
  const { values } = useFormikContext();

  const [script_name, script_status] = [
    scripts[ADS_RULE_SCRIPT.name],
    scripts[ADS_RULE_SCRIPT.status],
  ];

  const isStatusEnabled = values[script_status.name];

  return (
    <Card>
      <CardBody>
        <div className={style.sectionHeader}>
          <div className={style.sectionTitle}>
            <FileTextIcon className="text-primary mr-2" />
            <p className={style.sectionTitleText}>
              {formatMessage({ defaultMessage: "Thông tin quy tắc" })}
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-6">
            <Field
              name={ADS_RULE_SCRIPT.name}
              component={InputVertical}
              label={script_name.label}
              placeholder={script_name.placeholder}
              required={script_name.required}
              maxLength={ADS_RULE_CONSTANT.NAME_MAX_LENGTH}
            />
          </div>

          <div className="col-6">
            <div className="form-group">
              <label className="col-form-label">{script_status.label}</label>
              <div className={"d-flex align-items-center"}>
                <Field name={script_status.name} component={Switch} />
                <p className="mb-0 ml-2">
                  {isStatusEnabled
                    ? formatMessage({ defaultMessage: "Đang bật" })
                    : formatMessage({ defaultMessage: "Đang tắt" })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export { RuleInfoSection };
