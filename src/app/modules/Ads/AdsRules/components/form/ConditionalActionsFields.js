import React from "react";
import { Field, getIn, useFormikContext } from "formik";
import { useIntl } from "react-intl";
import {
  Checkbox,
  InputVertical,
} from "../../../../../../_metronic/_partials/controls";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import {
  ADJUSTMENT_TYPE,
  ADJUSTMENT_UNIT,
  adjustmentTypeOptions,
  campaignToggleOptions,
  TARGET_METRIC_NAME,
  BudgetUnitOptions,
  RoasUnitOptions,
} from "../../constants";
import { AUTO_CONFIG_ACTION } from "../AdsRuleScript";
import styles from "../../styles/MutationAdsRuleForm.module.css";
import makeAnimated from "react-select/animated";

const ConditionalActionsFields = ({ fieldPrefix }) => {
  const animatedComponents = makeAnimated();
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();

  const actionsPrefix = `${fieldPrefix}.${AUTO_CONFIG_ACTION.actions}`;
  const actions = getIn(values, actionsPrefix) || [];

  const isLastChecked = (targetMetricName) => {
    const targetMetricNames = [
      TARGET_METRIC_NAME.BUDGET,
      TARGET_METRIC_NAME.ROAS,
      TARGET_METRIC_NAME.CAMPAIGN_STATUS,
    ];
    const metricField = AUTO_CONFIG_ACTION.target_metric_name;

    const selectedActions = actions.filter((action) =>
      targetMetricNames.includes(action?.[metricField])
    );

    const isThisChecked = selectedActions.some(
      (action) => action?.[metricField] === targetMetricName
    );

    return selectedActions.length === 1 && isThisChecked;
  };

  const findActionIndex = (targetMetricName) => {
    return actions.findIndex(
      (action) =>
        action?.[AUTO_CONFIG_ACTION.target_metric_name] === targetMetricName
    );
  };

  const getActionPrefix = (targetMetricName) => {
    const index = findActionIndex(targetMetricName);
    if (index === -1) return null;
    return `${actionsPrefix}[${index}]`;
  };

  const toggleAction = (targetMetricName, checked) => {
    const currentActions = getIn(values, actionsPrefix) || [];
    const existingIndex = currentActions.findIndex(
      (action) =>
        action?.[AUTO_CONFIG_ACTION.target_metric_name] === targetMetricName
    );

    if (checked) {
      if (existingIndex === -1) {
        const newAction = {
          [AUTO_CONFIG_ACTION.target_metric_name]: targetMetricName,
        };
        setFieldValue(actionsPrefix, [...currentActions, newAction]);
      }
    } else {
      if (existingIndex !== -1) {
        const updatedActions = currentActions.filter(
          (_, index) => index !== existingIndex
        );
        setFieldValue(actionsPrefix, updatedActions);
      }
    }
  };

  const buildName = (prefix, name) => {
    if (!prefix) return null;
    return `${prefix}.${name}`;
  };

  const renderBudgetAction = () => {
    const budgetActionPrefix = getActionPrefix(TARGET_METRIC_NAME.BUDGET);
    const isChecked = budgetActionPrefix !== null;
    const adjustmentType = budgetActionPrefix
      ? getIn(
          values,
          buildName(budgetActionPrefix, AUTO_CONFIG_ACTION.adjustment_type)
        )
      : null;

    return (
      <div className={styles.checkboxContainer}>
        <div className="d-flex align-items-center">
          <Checkbox
            isSelected={isChecked}
            disabled={isLastChecked(TARGET_METRIC_NAME.BUDGET)}
            className="mr-2"
            size="checkbox-md"
            onChange={(e) => {
              toggleAction(TARGET_METRIC_NAME.BUDGET, e.target.checked);
            }}
          />
          <span style={{ fontWeight: 500 }}>
            {formatMessage({
              defaultMessage: "Điều chỉnh ngân sách hằng ngày",
            })}
          </span>
        </div>
        {isChecked && budgetActionPrefix && (
          <div className="mt-3">
            <div className="row">
              <div className="col-4">
                <Field
                  name={buildName(
                    budgetActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_type
                  )}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);
                    const options = adjustmentTypeOptions();
                    const selectedOption =
                      options.find((option) => option.value === field.value) ||
                      null;

                    const fieldWithOption = {
                      ...field,
                      value: selectedOption,
                    };

                    return (
                      <div>
                        <ReSelectVertical
                          field={fieldWithOption}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          options={options}
                          isForUT02={true}
                          hideBottom
                          components={animatedComponents}
                          placeholder={formatMessage({
                            defaultMessage: "Chọn loại điều chỉnh",
                          })}
                          onChanged={(option) => {
                            form.setFieldValue(
                              field.name,
                              option ? option.value : undefined
                            );
                            form.setFieldTouched(field.name, true);
                            if (option?.value === ADJUSTMENT_TYPE.SET) {
                              form.setFieldValue(
                                buildName(
                                  budgetActionPrefix,
                                  AUTO_CONFIG_ACTION.adjustment_value
                                ),
                                undefined
                              );
                              form.setFieldValue(
                                buildName(
                                  budgetActionPrefix,
                                  AUTO_CONFIG_ACTION.adjustment_unit
                                ),
                                ADJUSTMENT_UNIT.VND
                              );
                            }
                            form.setFieldValue(
                              buildName(
                                budgetActionPrefix,
                                AUTO_CONFIG_ACTION.adjustment_max_value
                              ),
                              ""
                            );
                            form.setFieldValue(
                              buildName(
                                budgetActionPrefix,
                                AUTO_CONFIG_ACTION.adjustment_min_value
                              ),
                              ""
                            );
                          }}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div className="col-4">
                <Field
                  name={buildName(
                    budgetActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_value
                  )}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);

                    return (
                      <div>
                        <InputVertical
                          field={field}
                          onBlur={() => {
                            form.setFieldTouched(field.name, true);
                          }}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          type="number"
                          placeholder={formatMessage({
                            defaultMessage: "Nhập giá trị",
                          })}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div className="col-3">
                <Field
                  name={buildName(
                    budgetActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_unit
                  )}
                >
                  {({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);
                    const options = BudgetUnitOptions;
                    const selectedOption =
                      options.find((option) => option.value === field.value) ||
                      null;

                    const fieldWithOption = {
                      ...field,
                      value: selectedOption,
                    };

                    return (
                      <div>
                        <ReSelectVertical
                          field={fieldWithOption}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          options={options}
                          isForUT02
                          hideBottom
                          placeholder={formatMessage({
                            defaultMessage: "Chọn đơn vị",
                          })}
                          isDisabled={adjustmentType === ADJUSTMENT_TYPE.SET}
                          onChanged={(option) => {
                            form.setFieldValue(
                              field.name,
                              option ? option.value : undefined
                            );
                            form.setFieldTouched(field.name, true);
                          }}
                        />
                      </div>
                    );
                  }}
                </Field>
              </div>
            </div>

            {adjustmentType !== ADJUSTMENT_TYPE.SET && (
              <div className="row mt-1">
                {adjustmentType === ADJUSTMENT_TYPE.INCREASE && (
                  <div className="col-4">
                    <Field
                      name={buildName(
                        budgetActionPrefix,
                        AUTO_CONFIG_ACTION.adjustment_max_value
                      )}
                      render={({ field, form }) => {
                        const error = getIn(form.errors, field.name);
                        const isTouched = getIn(form.touched, field.name);

                        return (
                          <div>
                            <InputVertical
                              field={field}
                              onBlur={() => {
                                form.setFieldTouched(field.name, true);
                              }}
                              form={{
                                ...form,
                                errors: { [field.name]: error },
                                touched: { [field.name]: isTouched },
                              }}
                              label={formatMessage({
                                defaultMessage: "Ngân sách tối đa",
                              })}
                              placeholder={formatMessage({
                                defaultMessage: "Nhập ngân sách tối đa",
                              })}
                              type="number"
                              allowNegative={false}
                            />
                          </div>
                        );
                      }}
                    />
                  </div>
                )}
                {adjustmentType === ADJUSTMENT_TYPE.REDUCE && (
                  <div className="col-4">
                    <Field
                      name={buildName(
                        budgetActionPrefix,
                        AUTO_CONFIG_ACTION.adjustment_min_value
                      )}
                      render={({ field, form }) => {
                        const error = getIn(form.errors, field.name);
                        const isTouched = getIn(form.touched, field.name);

                        return (
                          <div>
                            <InputVertical
                              field={field}
                              onBlur={() => {
                                form.setFieldTouched(field.name, true);
                              }}
                              form={{
                                ...form,
                                errors: { [field.name]: error },
                                touched: { [field.name]: isTouched },
                              }}
                              label={formatMessage({
                                defaultMessage: "Ngân sách tối thiểu",
                              })}
                              placeholder={formatMessage({
                                defaultMessage: "Nhập ngân sách tối thiểu",
                              })}
                              type="number"
                              allowNegative={false}
                            />
                          </div>
                        );
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderRoasAction = () => {
    const roasActionPrefix = getActionPrefix(TARGET_METRIC_NAME.ROAS);
    const isChecked = roasActionPrefix !== null;

    const adjustmentType = roasActionPrefix
      ? getIn(
          values,
          buildName(roasActionPrefix, AUTO_CONFIG_ACTION.adjustment_type)
        )
      : null;

    return (
      <div className={styles.checkboxContainer}>
        <div className="d-flex align-items-center">
          <Checkbox
            isSelected={isChecked}
            disabled={isLastChecked(TARGET_METRIC_NAME.ROAS)}
            className="mr-2"
            size="checkbox-md"
            onChange={(e) => {
              toggleAction(TARGET_METRIC_NAME.ROAS, e.target.checked);
            }}
          />
          <span style={{ fontWeight: 500 }}>
            {formatMessage({
              defaultMessage: "Điều chỉnh ROI mục tiêu",
            })}
          </span>
        </div>

        {isChecked && roasActionPrefix && (
          <div className="mt-3">
            <div className="row">
              <div className="col-4">
                <Field
                  name={buildName(
                    roasActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_type
                  )}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);
                    const options = adjustmentTypeOptions();
                    const selectedOption =
                      options.find((option) => option.value === field.value) ||
                      null;

                    const fieldWithOption = {
                      ...field,
                      value: selectedOption,
                    };

                    return (
                      <div>
                        <ReSelectVertical
                          field={fieldWithOption}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          options={options}
                          isForUT02={true}
                          hideBottom
                          components={animatedComponents}
                          placeholder={formatMessage({
                            defaultMessage: "Chọn loại điều chỉnh",
                          })}
                          onChanged={(option) => {
                            form.setFieldValue(
                              field.name,
                              option ? option.value : undefined
                            );
                            form.setFieldValue(
                              buildName(
                                roasActionPrefix,
                                AUTO_CONFIG_ACTION.adjustment_value
                              ),
                              ""
                            );
                            form.setFieldTouched(field.name, true);
                            if (option?.value === ADJUSTMENT_TYPE.SET) {
                              form.setFieldValue(
                                buildName(
                                  roasActionPrefix,
                                  AUTO_CONFIG_ACTION.adjustment_unit
                                ),
                                null
                              );
                            }
                            form.setFieldValue(
                              buildName(
                                roasActionPrefix,
                                AUTO_CONFIG_ACTION.adjustment_max_value
                              ),
                              ""
                            );
                            form.setFieldValue(
                              buildName(
                                roasActionPrefix,
                                AUTO_CONFIG_ACTION.adjustment_min_value
                              ),
                              ""
                            );
                          }}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div className="col-4">
                <Field
                  name={buildName(
                    roasActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_value
                  )}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);

                    return (
                      <div>
                        <InputVertical
                          field={field}
                          onBlur={() => {
                            form.setFieldTouched(field.name, true);
                          }}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          allowNegative={false}
                          type="number"
                          placeholder={formatMessage({
                            defaultMessage: "Nhập giá trị",
                          })}
                          decimalScale={1}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div className="col-3">
                <Field
                  name={buildName(
                    roasActionPrefix,
                    AUTO_CONFIG_ACTION.adjustment_unit
                  )}
                >
                  {({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);
                    const options = RoasUnitOptions;
                    const selectedOption =
                      options.find((option) => option.value === field.value) ||
                      null;

                    const fieldWithOption = {
                      ...field,
                      value: selectedOption,
                    };

                    return (
                      <div>
                        <ReSelectVertical
                          field={fieldWithOption}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          options={options}
                          isForUT02
                          hideBottom
                          isDisabled={adjustmentType === ADJUSTMENT_TYPE.SET}
                          placeholder={formatMessage({
                            defaultMessage: "Chọn đơn vị",
                          })}
                          onChanged={(option) => {
                            form.setFieldValue(
                              field.name,
                              option ? option.value : undefined
                            );
                            form.setFieldTouched(field.name, true);
                          }}
                        />
                      </div>
                    );
                  }}
                </Field>
              </div>
            </div>

            {adjustmentType !== ADJUSTMENT_TYPE.SET && (
              <div className="row mt-1">
                {adjustmentType === ADJUSTMENT_TYPE.INCREASE && (
                  <div className="col-4">
                    <Field
                      name={buildName(
                        roasActionPrefix,
                        AUTO_CONFIG_ACTION.adjustment_max_value
                      )}
                      render={({ field, form }) => {
                        const error = getIn(form.errors, field.name);
                        const isTouched = getIn(form.touched, field.name);

                        return (
                          <div>
                            <InputVertical
                              field={field}
                              onBlur={() => {
                                form.setFieldTouched(field.name, true);
                              }}
                              form={{
                                ...form,
                                errors: { [field.name]: error },
                                touched: { [field.name]: isTouched },
                              }}
                              label={formatMessage({
                                defaultMessage: "ROI mục tiêu tối đa",
                              })}
                              placeholder={formatMessage({
                                defaultMessage: "Nhập ROI mục tiêu tối đa",
                              })}
                              decimalScale={1}
                              type="number"
                              allowNegative={false}
                            />
                          </div>
                        );
                      }}
                    />
                  </div>
                )}
                {adjustmentType === ADJUSTMENT_TYPE.REDUCE && (
                  <div className="col-4">
                    <Field
                      name={buildName(
                        roasActionPrefix,
                        AUTO_CONFIG_ACTION.adjustment_min_value
                      )}
                      render={({ field, form }) => {
                        const error = getIn(form.errors, field.name);
                        const isTouched = getIn(form.touched, field.name);

                        return (
                          <div>
                            <InputVertical
                              field={field}
                              onBlur={() => {
                                form.setFieldTouched(field.name, true);
                              }}
                              form={{
                                ...form,
                                errors: { [field.name]: error },
                                touched: { [field.name]: isTouched },
                              }}
                              label={formatMessage({
                                defaultMessage: "ROI mục tiêu tối thiểu",
                              })}
                              placeholder={formatMessage({
                                defaultMessage: "Nhập ROI mục tiêu tối thiểu",
                              })}
                              type="number"
                              allowNegative={false}
                              decimalScale={1}
                            />
                          </div>
                        );
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderCampaignAction = () => {
    const campaignActionPrefix = getActionPrefix(
      TARGET_METRIC_NAME.CAMPAIGN_STATUS
    );
    const isChecked = campaignActionPrefix !== null;

    return (
      <div className={styles.checkboxContainer}>
        <div className="d-flex align-items-center">
          <Checkbox
            isSelected={isChecked}
            disabled={isLastChecked(TARGET_METRIC_NAME.CAMPAIGN_STATUS)}
            className="mr-2"
            size="checkbox-md"
            onChange={(e) => {
              toggleAction(
                TARGET_METRIC_NAME.CAMPAIGN_STATUS,
                e.target.checked
              );
            }}
          />
          <span style={{ fontWeight: 500 }}>
            {formatMessage({
              defaultMessage: "Bật/Tắt chiến dịch",
            })}
          </span>
        </div>

        {isChecked && campaignActionPrefix && (
          <div className="row mt-3">
            <div className="col-4">
              <Field
                name={buildName(
                  campaignActionPrefix,
                  AUTO_CONFIG_ACTION.adjustment_value
                )}
                render={({ field, form }) => {
                  const error = getIn(form.errors, field.name);
                  const isTouched = getIn(form.touched, field.name);
                  const options = campaignToggleOptions();

                  const selectedOption =
                    options.find((option) => option.value === field.value) ||
                    null;

                  const fieldWithOption = {
                    ...field,
                    value: selectedOption,
                  };

                  return (
                    <div>
                      <ReSelectVertical
                        field={fieldWithOption}
                        form={{
                          ...form,
                          errors: { [field.name]: error },
                          touched: { [field.name]: isTouched },
                        }}
                        isForUT02={true}
                        isCreatable
                        components={animatedComponents}
                        options={options}
                        placeholder={formatMessage({
                          defaultMessage: "Chọn trạng thái",
                        })}
                        onChanged={(option) => {
                          form.setFieldValue(
                            field.name,
                            option ? option.value : undefined
                          );
                          form.setFieldTouched(field.name, true);
                        }}
                      />
                    </div>
                  );
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <p
        style={{
          fontSize: 14,
          fontWeight: 600,
          marginBottom: "8px",
        }}
      >
        {formatMessage({
          defaultMessage: "Thực hiện các hành động sau",
        })}
      </p>

      {renderBudgetAction()}
      {renderRoasAction()}
      {renderCampaignAction()}

      <p className="text-muted mt-2 mb-0" style={{ fontSize: "12px" }}>
        {formatMessage({
          defaultMessage:
            "Hệ thống sẽ thực hiện các hành động đã chọn ngay khi điều kiện được thỏa mãn",
        })}
      </p>
    </div>
  );
};

export { ConditionalActionsFields };
