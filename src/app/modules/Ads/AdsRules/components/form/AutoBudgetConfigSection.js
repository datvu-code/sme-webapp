import React from "react";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { WalletIcon } from "../../../icons";
import style from "../../styles/MutationAdsRuleForm.module.css";
import { ADS_RULE_SCRIPT, useAdsRuleScript } from "../AdsRuleScript";
import { Field, useFormikContext } from "formik";
import { Switch } from "../../../../../../_metronic/_partials/controls/forms/Switch";
import { Collapse as BsCollapse } from "react-bootstrap";
import { AutoBudgetConfigList } from "./AutoBudgetConfigList";

const AutoBudgetConfigSection = () => {
  const { formatMessage } = useIntl();
  const scripts = useAdsRuleScript();
  const { values } = useFormikContext();
  const script_auto_budget = scripts[ADS_RULE_SCRIPT.auto_budget_config];

  const isAutoBudgetEnabledTitle = values[ADS_RULE_SCRIPT.auto_budget_config]
    ? formatMessage({ defaultMessage: "Đang bật" })
    : formatMessage({ defaultMessage: "Đang tắt" });

  return (
    <Card>
      <CardBody>
        <div className={style.sectionHeader}>
          <div className={style.sectionTitle}>
            <WalletIcon className="text-primary mr-2" />
            <p className={style.sectionTitleText}>{script_auto_budget.label}</p>
          </div>
          <div className="d-flex align-items-center">
            <label className="mr-2 mb-0">{isAutoBudgetEnabledTitle}</label>
            <Field name={script_auto_budget.name} component={Switch} />
          </div>
        </div>

        <div className="mt-2">
          <p className="text-muted mb-0">
            {formatMessage({
              defaultMessage:
                "Tự động điều chỉnh ngân sách và ROI mục tiêu theo các mốc thời gian đã cấu hình. Nếu trùng thời điểm với cấu hình theo điều kiện, hệ thống sẽ ưu tiên áp dụng theo cấu hình này trước",
            })}
          </p>
        </div>

        <BsCollapse in={values[script_auto_budget.name]}>
          <div className="mt-4">
            <AutoBudgetConfigList />
          </div>
        </BsCollapse>
      </CardBody>
    </Card>
  );
};

export { AutoBudgetConfigSection };
