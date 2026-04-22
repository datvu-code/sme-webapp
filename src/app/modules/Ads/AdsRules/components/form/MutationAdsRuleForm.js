import { Formik } from "formik";
import React from "react";
import {
  RuleInfoSection,
  RuleTargetSection,
  AutoBudgetConfigSection,
  ConditionalAdjustmentConfigSection,
} from "./";
import { validationAdsRuleSchema } from "../../schemas";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import { CloseIcon, PowerIcon, SaveIcon } from "../../../icons";
import { ADS_RULE_SCRIPT } from "../AdsRuleScript";

const errorsToTouched = (errors) => {
  if (!errors || typeof errors !== "object") {
    return {};
  }

  const touched = {};

  Object.keys(errors).forEach((key) => {
    const error = errors[key];

    if (Array.isArray(error)) {
      touched[key] = error.map((item) => {
        if (item && typeof item === "object") {
          return errorsToTouched(item);
        }
        return true;
      });
    } else if (error && typeof error === "object") {
      touched[key] = errorsToTouched(error);
    } else {
      touched[key] = true;
    }
  });

  return touched;
};

const MutationAdsRuleForm = ({
  initialValues = {},
  mode = "create",
  onSubmit,
  onCancel,
  onSave,
}) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();

  const validateConfigs = (values) => {
    const autoBudgetEnabled = values[ADS_RULE_SCRIPT.auto_budget_config];
    const conditionalAdjustmentEnabled =
      values[ADS_RULE_SCRIPT.conditional_adjustment_config];

    if (!autoBudgetEnabled && !conditionalAdjustmentEnabled) {
      addToast(
        formatMessage({
          defaultMessage: "Vui lòng bật ít nhất một cấu hình để lưu quy tắc.",
        }),
        { appearance: "error" }
      );
      return false;
    }
    return true;
  };

  const isEditMode = mode === "edit";
  const isCreateMode = mode === "create";

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationAdsRuleSchema}
      validateOnMount={true}
      onSubmit={(values, formikHelpers) => {
        if (!validateConfigs(values)) {
          return;
        }
        onSubmit && onSubmit(values, formikHelpers, { mode });
      }}
    >
      {({ handleSubmit, values, validateForm, setTouched, dirty }) => {

        return (
          <form onSubmit={handleSubmit}>
            <RuleInfoSection />
            <RuleTargetSection isDisabled={isEditMode} />
            <AutoBudgetConfigSection />
            <ConditionalAdjustmentConfigSection />

            <Card style={{ position: "sticky", bottom: 0 }}>
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <p className="mb-0">
                    {formatMessage({
                      defaultMessage: "Tại thời điểm thực thi, hệ thống mất khoảng 5 phút để thực thi quy tắc và hoàn tất đồng bộ dữ liệu lên sàn nếu có điều chỉnh",
                    })}
                  </p>

                  <div className="d-flex justify-content-end">
                    {isCreateMode && (
                      <>
                        <button
                          type="button"
                          onClick={onCancel}
                          className="btn btn-secondary mr-3 d-flex align-items-center"
                        >
                          <CloseIcon className="mr-2" />
                          {formatMessage({ defaultMessage: "Hủy" })}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!validateConfigs(values)) {
                              return;
                            }

                            const errors = await validateForm();

                            if (Object.keys(errors).length > 0) {
                              const touched = errorsToTouched(errors);
                              setTouched(touched, true);
                              return;
                            }

                            onSave && onSave(values);
                          }}
                          className="btn btn-secondary mr-3 d-flex align-items-center"
                        >
                          <SaveIcon className="mr-2" />
                          {formatMessage({ defaultMessage: "Lưu" })}
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary d-flex align-items-center"
                        >
                          <PowerIcon className="mr-2" />
                          {formatMessage({
                            defaultMessage: "Lưu & Bật Quy Tắc",
                          })}
                        </button>
                      </>
                    )}

                    {isEditMode && (
                      <>
                        <button
                          type="button"
                          onClick={onCancel}
                          className="btn btn-secondary mr-3 d-flex align-items-center"
                        >
                          <CloseIcon className="mr-2" />
                          {formatMessage({ defaultMessage: "Hủy" })}
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary d-flex align-items-center"
                          disabled={!dirty}
                        >
                          <SaveIcon className="mr-2" />
                          {formatMessage({ defaultMessage: "Cập nhật" })}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          </form>
        );
      }}
    </Formik>
  );
};

export { MutationAdsRuleForm };
