import { Field, FieldArray, getIn, useFormikContext } from "formik";
import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import makeAnimated from "react-select/animated";
import { InputVertical } from "../../../../../../_metronic/_partials/controls";
import { RadioGroup } from "../../../../../../_metronic/_partials/controls/forms/RadioGroup";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import { PlusIcon, TrashIcon } from "../../../icons";
import {
  compareOperatorTypeOptions,
  compareTimeTypeOptions,
  compareTypeOptions,
  compareUnitTypeOptions,
  COMPARE_TYPE,
  initConditionItem,
  metricNameTypeOptions,
  objectTypeOptions,
  clearMetricCompareValue,
  clearFixCompareValue,
  METRIC_NAME_TYPE,
  GROUP_OPERATOR_TYPE,
  COMPARE_UNIT_TYPE,
  COMPARE_OPERATOR_TYPE,
} from "../../constants";
import { AUTO_CONFIG_CONDITION, AUTO_CONFIG_GROUP } from "../AdsRuleScript";
import {
  generateFixConfirmText,
  generateMetricConfirmText,
} from "../../../utils/conditionUtils";

const ConditionsList = ({ fieldPrefix }) => {
  const { formatMessage } = useIntl();
  const { values } = useFormikContext();
  const animatedComponents = makeAnimated();

  const conditionsPrefix = `${fieldPrefix}.${AUTO_CONFIG_CONDITION.conditions}`;
  const conditions = getIn(values, conditionsPrefix) || [];

  const options = useMemo(
    () => ({
      compareTypeOptions: compareTypeOptions,
      objectOptions: objectTypeOptions,
      metricNameOptions: metricNameTypeOptions,
      compareTimeOptions: compareTimeTypeOptions,
      compareOperatorOptions: compareOperatorTypeOptions,
      compareUnitOptions: compareUnitTypeOptions,
    }),
    []
  );

  const handleAddCondition = (arrayHelpers) => {
    arrayHelpers.push(initConditionItem);
  };

  const handleRemoveCondition = (index, arrayHelpers) => {
    if (conditions.length <= 1) {
      return;
    }
    arrayHelpers.remove(index);
  };

  const buildFieldName = (conditionIndex, fieldName) => {
    return `${conditionsPrefix}[${conditionIndex}].${fieldName}`;
  };

  // Helper functions to generate confirm text
  const getFixConfirmText = (conditionIndex) => {
    const condition = conditions[conditionIndex];
    return generateFixConfirmText(condition, options);
  };

  const getMetricConfirmText = (conditionIndex) => {
    const condition = conditions[conditionIndex];
    return generateMetricConfirmText(condition, options);
  };

  // Get group operator value from form
  const groupOperatorFieldName = `${fieldPrefix}.${AUTO_CONFIG_GROUP.group_operator}`;
  const groupOperator = getIn(values, groupOperatorFieldName);

  // Function to return operator text
  const getOperatorText = () => {
    if (groupOperator === GROUP_OPERATOR_TYPE.AND) {
      return formatMessage({ defaultMessage: "VÀ" });
    } else if (groupOperator === GROUP_OPERATOR_TYPE.OR) {
      return formatMessage({ defaultMessage: "HOẶC" });
    }
    return "";
  };

  return (
    <FieldArray
      name={conditionsPrefix}
      render={(arrayHelpers) => (
        <div>
          {conditions.length > 0 &&
            conditions.map((condition, conditionIndex) => {
              const compareTypeFieldName = buildFieldName(
                conditionIndex,
                AUTO_CONFIG_CONDITION.compare_type
              );
              const compareType = getIn(values, compareTypeFieldName);

              return (
                <React.Fragment key={condition.id || conditionIndex}>
                  <div
                    style={{
                      border: "1px solid #dee2e6",
                      borderRadius: "8px",
                      padding: "1rem",
                      marginBottom: "1rem",
                      backgroundColor: "#fff",
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ margin: 0, fontWeight: 600 }}>
                        {formatMessage(
                          { defaultMessage: "Điều kiện {index}" },
                          { index: conditionIndex + 1 }
                        )}
                      </h6>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveCondition(conditionIndex, arrayHelpers)
                        }
                        disabled={conditions.length <= 1}
                        className="btn btn-sm btn-link text-danger p-0"
                      >
                        <TrashIcon />
                      </button>
                    </div>

                    {/* Compare Type Radio */}
                    <div className="mb-3">
                      <Field
                        name={buildFieldName(
                          conditionIndex,
                          AUTO_CONFIG_CONDITION.compare_type
                        )}
                        render={({ field, form }) => (
                          <RadioGroup
                            field={field}
                            form={form}
                            isCenter
                            customFeedbackLabel={" "}
                            options={options.compareTypeOptions}
                            onChangeOption={(value) => {
                              form.setFieldValue(field.name, value);
                              form.setFieldTouched(field.name, true);

                              if (value === COMPARE_TYPE.METRIC) {
                                const fieldsToClear = clearMetricCompareValue();
                                Object.keys(fieldsToClear).forEach(
                                  (fieldName) => {
                                    form.setFieldValue(
                                      buildFieldName(conditionIndex, fieldName),
                                      fieldsToClear[fieldName]
                                    );
                                  }
                                );
                              }
                              if (value === COMPARE_TYPE.FIX) {
                                const fieldsToClear = clearFixCompareValue();
                                Object.keys(fieldsToClear).forEach(
                                  (fieldName) => {
                                    form.setFieldValue(
                                      buildFieldName(conditionIndex, fieldName),
                                      fieldsToClear[fieldName]
                                    );
                                  }
                                );
                              }
                            }}
                          />
                        )}
                      />
                    </div>

                    {/* Condition Fields Row - Only render when compare_type is FIX */}
                    {compareType === COMPARE_TYPE.FIX && (
                      <>
                        <div className="row">
                          {/* Object Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.object
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.objectOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

                                const fieldWithOption = {
                                  ...field,
                                  value: selectedOption,
                                };

                                return (
                                  <div>
                                    <label className="col-form-label">
                                      {formatMessage({
                                        defaultMessage: "Đối tượng",
                                      })}
                                    </label>
                                    <ReSelectVertical
                                      field={fieldWithOption}
                                      form={{
                                        ...form,
                                        errors: { [field.name]: error },
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.objectOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn đối tượng",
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

                          {/* Metric Name Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.metric_name
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.metricNameOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.metricNameOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      label={formatMessage({
                                        defaultMessage: "Chỉ số",
                                      })}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn chỉ số",
                                      })}
                                      onChanged={(option) => {
                                        form.setFieldValue(
                                          field.name,
                                          option ? option.value : undefined
                                        );
                                        form.setFieldValue(
                                          buildFieldName(
                                            conditionIndex,
                                            AUTO_CONFIG_CONDITION.compare_value
                                          ),
                                          ""
                                        );
                                        form.setFieldTouched(field.name, true);
                                      }}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>
                          {/* Time Range Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.first_compare_time
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                const selectedOption =
                                  options.compareTimeOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      label={formatMessage({
                                        defaultMessage: "Khoảng thời gian",
                                      })}
                                      options={options.compareTimeOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn khoảng thời gian",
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

                          {/* Compare Operator Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.compare_operator
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.compareOperatorOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.compareOperatorOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn so sánh",
                                      })}
                                      label={formatMessage({
                                        defaultMessage: "So sánh",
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

                          <div className="col-4">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.compare_value
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                // Get metric_name value to check if it's COST or BUDGET
                                const metricNameValue = getIn(
                                  form.values,
                                  buildFieldName(
                                    conditionIndex,
                                    AUTO_CONFIG_CONDITION.metric_name
                                  )
                                );

                                // Check if metric_name is COST or BUDGET
                                const isCostOrBudget =
                                  metricNameValue === METRIC_NAME_TYPE.COST ||
                                  metricNameValue === METRIC_NAME_TYPE.BUDGET;

                                return (
                                  <div>
                                    <InputVertical
                                      field={field}
                                      form={{
                                        ...form,
                                        errors: { [field.name]: error },
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      type="number"
                                      placeholder={formatMessage({
                                        defaultMessage: "Nhập giá trị",
                                      })}
                                      addOnRight={isCostOrBudget ? "VNĐ" : ""}
                                      decimalScale={isCostOrBudget ? 0 : 1}
                                      allowNegative={false}
                                      onBlur={() => {
                                        form.setFieldTouched(field.name, true);
                                      }}
                                      label={formatMessage({
                                        defaultMessage: "Giá trị",
                                      })}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>
                        </div>
                        {getFixConfirmText(conditionIndex) && (
                          <div className="mt-3 text-muted">
                            {getFixConfirmText(conditionIndex)}
                          </div>
                        )}
                      </>
                    )}

                    {compareType === COMPARE_TYPE.METRIC && (
                      <>
                        <div className="row">
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.object
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.objectOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

                                const fieldWithOption = {
                                  ...field,
                                  value: selectedOption,
                                };

                                return (
                                  <div>
                                    <label className="col-form-label">
                                      {formatMessage({
                                        defaultMessage: "Đối tượng",
                                      })}
                                    </label>
                                    <ReSelectVertical
                                      field={fieldWithOption}
                                      form={{
                                        ...form,
                                        errors: { [field.name]: error },
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.objectOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn đối tượng",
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

                          {/* Metric Name Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.metric_name
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.metricNameOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.metricNameOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      label={formatMessage({
                                        defaultMessage: "Chỉ số 1",
                                      })}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn chỉ số",
                                      })}
                                      onChanged={(option) => {
                                        form.setFieldValue(
                                          field.name,
                                          option ? option.value : undefined
                                        );
                                        form.setFieldValue(
                                          buildFieldName(
                                            conditionIndex,
                                            AUTO_CONFIG_CONDITION.compare_value
                                          ),
                                          ""
                                        );
                                        form.setFieldValue(
                                          buildFieldName(
                                            conditionIndex,
                                            AUTO_CONFIG_CONDITION.metric_compare
                                          ),
                                          undefined
                                        );
                                        // Clear compare_unit when metric_name changes
                                        form.setFieldValue(
                                          buildFieldName(
                                            conditionIndex,
                                            AUTO_CONFIG_CONDITION.compare_unit
                                          ),
                                          undefined
                                        );
                                        form.setFieldTouched(field.name, true);
                                      }}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>

                          {/* Time Range Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.first_compare_time
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                const selectedOption =
                                  options.compareTimeOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      label={formatMessage({
                                        defaultMessage: "Khoảng thời gian",
                                      })}
                                      options={options.compareTimeOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn khoảng thời gian",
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

                          {/* Compare Operator Dropdown */}
                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.compare_operator
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);
                                const selectedOption =
                                  options.compareOperatorOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={options.compareOperatorOptions}
                                      isForUT02
                                      hideBottom
                                      label={formatMessage({
                                        defaultMessage: "So sánh",
                                      })}
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn so sánh",
                                      })}
                                      onChanged={(option) => {
                                        form.setFieldValue(
                                          field.name,
                                          option ? option.value : undefined
                                        );
                                        form.setFieldValue(
                                          buildFieldName(
                                            conditionIndex,
                                            AUTO_CONFIG_CONDITION.compare_unit
                                          ),
                                          null
                                        );
                                        form.setFieldTouched(field.name, true);
                                      }}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>

                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.compare_value
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);


                                const metricNameValue = getIn(
                                  form.values,
                                  buildFieldName(
                                    conditionIndex,
                                    AUTO_CONFIG_CONDITION.metric_name
                                  )
                                );
                                const isCostOrBudget =
                                  metricNameValue === METRIC_NAME_TYPE.COST ||
                                  metricNameValue === METRIC_NAME_TYPE.BUDGET;
                                const decimalScale = isCostOrBudget ? 0 : 1;
                               

                                return (
                                  <div>
                                    <InputVertical
                                      field={field}
                                      form={{
                                        ...form,
                                        errors: { [field.name]: error },
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      label={formatMessage({
                                        defaultMessage: "Giá trị",
                                      })}
                                      type="number"
                                      placeholder={formatMessage({
                                        defaultMessage: "Nhập giá trị",
                                      })}
                                      decimalScale={decimalScale}
                                      allowNegative={false}
                                      onBlur={() => {
                                        form.setFieldTouched(field.name, true);
                                      }}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>

                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.compare_unit
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                // Get metric_name value to filter options
                                const metricNameValue = getIn(
                                  form.values,
                                  buildFieldName(
                                    conditionIndex,
                                    AUTO_CONFIG_CONDITION.metric_name
                                  )
                                );

                                // Get compare_operator value to filter options
                                const compareOperatorValue = getIn(
                                  form.values,
                                  buildFieldName(
                                    conditionIndex,
                                    AUTO_CONFIG_CONDITION.compare_operator
                                  )
                                );

                                // Filter options based on metric_name
                                let filteredOptions =
                                  options.compareUnitOptions;
                                if (metricNameValue) {
                                  if (
                                    metricNameValue === METRIC_NAME_TYPE.COST ||
                                    metricNameValue === METRIC_NAME_TYPE.BUDGET
                                  ) {
                                    // For COST and BUDGET: show MULTIPLE, PERCENT, VND
                                    filteredOptions = options.compareUnitOptions.filter(
                                      (opt) =>
                                        opt.value ===
                                          COMPARE_UNIT_TYPE.MULTIPLE ||
                                        opt.value ===
                                          COMPARE_UNIT_TYPE.PERCENT ||
                                        opt.value === COMPARE_UNIT_TYPE.VND
                                    );
                                  } else if (
                                    metricNameValue === METRIC_NAME_TYPE.ROAS ||
                                    metricNameValue === METRIC_NAME_TYPE.ROI
                                  ) {
                                    // For ROAS and ROI: show MULTIPLE, PERCENT, ROAS
                                    filteredOptions = options.compareUnitOptions.filter(
                                      (opt) =>
                                        opt.value ===
                                          COMPARE_UNIT_TYPE.MULTIPLE ||
                                        opt.value ===
                                          COMPARE_UNIT_TYPE.PERCENT ||
                                        opt.value === COMPARE_UNIT_TYPE.ROAS
                                    );
                                  }
                                }

                                // If compare_operator is EQUAL or NOT_EQUAL, hide VND and ROAS
                                if (
                                  compareOperatorValue ===
                                    COMPARE_OPERATOR_TYPE.EQUAL ||
                                  compareOperatorValue ===
                                    COMPARE_OPERATOR_TYPE.NOT_EQUAL
                                ) {
                                  filteredOptions = filteredOptions.filter(
                                    (opt) =>
                                      opt.value !== COMPARE_UNIT_TYPE.VND &&
                                      opt.value !== COMPARE_UNIT_TYPE.ROAS
                                  );
                                }

                                const selectedOption =
                                  filteredOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={filteredOptions}
                                      isForUT02
                                      hideBottom
                                      label={formatMessage({
                                        defaultMessage: "Đơn vị",
                                      })}
                                      components={animatedComponents}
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
                            />
                          </div>

                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.metric_compare
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                const metricNameValue = getIn(
                                  form.values,
                                  buildFieldName(
                                    conditionIndex,
                                    AUTO_CONFIG_CONDITION.metric_name
                                  )
                                );

                                let filteredOptions = options.metricNameOptions;
                                if (metricNameValue) {
                                  if (
                                    metricNameValue === METRIC_NAME_TYPE.COST ||
                                    metricNameValue === METRIC_NAME_TYPE.BUDGET
                                  ) {
                                    filteredOptions = options.metricNameOptions.filter(
                                      (opt) =>
                                        opt.value === METRIC_NAME_TYPE.COST ||
                                        opt.value === METRIC_NAME_TYPE.BUDGET
                                    );
                                  } else if (
                                    metricNameValue === METRIC_NAME_TYPE.ROAS ||
                                    metricNameValue === METRIC_NAME_TYPE.ROI
                                  ) {
                                    filteredOptions = options.metricNameOptions.filter(
                                      (opt) =>
                                        opt.value === METRIC_NAME_TYPE.ROAS ||
                                        opt.value === METRIC_NAME_TYPE.ROI
                                    );
                                  }
                                }

                                const selectedOption =
                                  filteredOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      options={filteredOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      label={formatMessage({
                                        defaultMessage: "Chỉ số 2",
                                      })}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn chỉ số",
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

                          <div className="col-2">
                            <Field
                              name={buildFieldName(
                                conditionIndex,
                                AUTO_CONFIG_CONDITION.second_compare_time
                              )}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                const selectedOption =
                                  options.compareTimeOptions.find(
                                    (opt) => opt.value === field.value
                                  ) || null;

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
                                        touched: {
                                          [field.name]: shouldShowError,
                                        },
                                      }}
                                      label={formatMessage({
                                        defaultMessage: "Khoảng thời gian",
                                      })}
                                      options={options.compareTimeOptions}
                                      isForUT02
                                      hideBottom
                                      components={animatedComponents}
                                      placeholder={formatMessage({
                                        defaultMessage: "Chọn khoảng thời gian",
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
                        {getMetricConfirmText(conditionIndex) && (
                          <div className="mt-3 text-muted">
                            {getMetricConfirmText(conditionIndex)}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {/* Display operator text after each condition except the last one */}
                  {conditionIndex < conditions.length - 1 && (
                    <div
                      className="d-flex justify-content-center align-items-center"
                      style={{
                        fontWeight: 600,
                        color: "#495057",
                        fontSize: "20px",
                        marginBottom: "13px",
                      }}
                    >
                      {getOperatorText()}
                    </div>
                  )}
                </React.Fragment>
              );
            })}

          <button
            type="button"
            onClick={() => handleAddCondition(arrayHelpers)}
            className="btn btn-secondary btn-sm mt-2"
          >
            <PlusIcon className="mr-2" />
            {formatMessage({ defaultMessage: "Thêm điều kiện" })}
          </button>
        </div>
      )}
    />
  );
};

export { ConditionsList };
