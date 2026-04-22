import clsx from "clsx";
import { Field, FieldArray, getIn, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import TimePicker from "rsuite/TimePicker";
import {
  FieldFeedbackLabel,
  InputVertical,
} from "../../../../../../_metronic/_partials/controls";
import { RadioGroup } from "../../../../../../_metronic/_partials/controls/forms/RadioGroup";
import { PlusIcon } from "../../../icons";
import { dateToTimeString, timeStringToDate } from "../../../utils/dateUtils";
import {
  ADS_RULE_CONSTANT,
  GROUP_OPERATOR_OPTIONS,
  initConditionItem,
  initValuesConditionalConfigItem,
  SPECIFIED_DAY,
} from "../../constants";
import { useExcludeOptions } from "../../hooks";
import {
  ADS_RULE_SCRIPT,
  AUTO_CONFIG_CONDITION,
  AUTO_CONFIG_GROUP,
} from "../AdsRuleScript";
import { SortList, SortListItem } from "../SortableList";
import { ConditionalActionsFields } from "./ConditionalActionsFields";
import { ConditionsList } from "./ConditionsList";
import { ConditionScheduleExclusionFields } from "./ConditionScheduleExclusionFields";

const ConditionalAdjustmentConfigList = () => {
  const { values, setFieldValue } = useFormikContext();
  const list = values[ADS_RULE_SCRIPT.conditional_config_items] || [];
  const { formatMessage } = useIntl();
  const conditional_config_items = ADS_RULE_SCRIPT.conditional_config_items;

  const timeExecuteName = (index) => {
    return `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.time_interval_execute}`;
  };

  const dailyLimitName = (index) => {
    return `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.daily_limit}`;
  };

  const {
    excludeMonthOptions,
    excludeDayOptions,
    excludeWeekOptions,
  } = useExcludeOptions();

  const handleAdd = (arrayHelpers) => {
    const newPriority = list.length + 1;
    arrayHelpers.push({
      ...initValuesConditionalConfigItem,
      id: `${Date.now()}-${Math.random()}`,
      [AUTO_CONFIG_GROUP.name]: `Bộ điều kiện & hành động ${newPriority}`,
      [AUTO_CONFIG_GROUP.priority]: newPriority,
      [AUTO_CONFIG_CONDITION.conditions]: [
        {
          ...initConditionItem,
          id: `${Date.now()}-${Math.random()}`,
        },
      ],
    });
  };

  const handleRemove = (id) => {
    const currentList = values[ADS_RULE_SCRIPT.conditional_config_items] || [];
    if (currentList.length <= 1) {
      return;
    }
    const index = currentList.findIndex((item) => item.id === id);
    if (index >= 0) {
      const newList = currentList
        .filter((item) => item.id !== id)
        .map((item, idx) => ({
          ...item,
          [AUTO_CONFIG_GROUP.priority]: idx + 1,
        }));
      setFieldValue(conditional_config_items, newList);
    }
  };

  const handleSortEnd = (newItems) => {
    setFieldValue(conditional_config_items, newItems);
  };

  return (
    <FieldArray
      name={conditional_config_items}
      render={(arrayHelpers) => (
        <div>
          {list.length > 0 && (
            <SortList
              items={list}
              onSortEnd={handleSortEnd}
              onRemove={(id) => handleRemove(id, arrayHelpers)}
              priorityFieldName={AUTO_CONFIG_GROUP.priority}
            >
              <SortListItem
                deleteProps={{ disabled: list.length <= 1 }}
                toolTipContent="Bộ có ưu tiên cao hơn sẽ được thực hiện trước"
                header={({ index }) => {
                  const fieldName = `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.name}`;

                  return (
                    <div className="ml-2">
                      <Field
                        name={fieldName}
                        render={({ field, form }) => {
                          const error = getIn(form.errors, field.name);
                          const isTouched = getIn(form.touched, field.name);

                          return (
                            <div style={{ width: "240px" }}>
                              <InputVertical
                                field={field}
                                form={{
                                  ...form,
                                  errors: { [field.name]: error },
                                  touched: { [field.name]: isTouched },
                                }}
                                maxLength={
                                  ADS_RULE_CONSTANT.AUTO_BUDGET_CONFIG_NAME_MAX_LENGTH
                                }
                                absolute={true}
                              />
                            </div>
                          );
                        }}
                      />
                    </div>
                  );
                }}
              >
                {({ index }) => (
                  <div>
                    <ConditionScheduleExclusionFields
                      fieldPrefix={`${conditional_config_items}[${index}]`}
                      baseFieldName={conditional_config_items}
                      index={index}
                      excludeMonthOptions={excludeMonthOptions}
                      excludeWeekOptions={excludeWeekOptions}
                      excludeDayOptions={excludeDayOptions}
                      description={formatMessage({
                        defaultMessage:
                          "Quy tắc sẽ không áp dụng trong khoảng thời gian này",
                      })}
                    />

                    <div
                      style={{
                        borderTop: "1px solid #dee2e6",
                        marginTop: "1rem",
                        marginBottom: "1rem",
                      }}
                    />

                    <div>
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          marginBottom: "8px",
                        }}
                      >
                        {formatMessage({
                          defaultMessage: "Nếu đáp ứng những điều kiện này ",
                        })}
                      </p>

                      <div className="d-flex align-items-center mb-2">
                        <label className="mr-3">
                          {formatMessage({
                            defaultMessage: "Kết hợp điều kiện: ",
                          })}
                        </label>
                        <Field
                          name={`${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.group_operator}`}
                          component={RadioGroup}
                          isCenter
                          customFeedbackLabel={" "}
                          options={GROUP_OPERATOR_OPTIONS}
                        />
                      </div>

                      <ConditionsList
                        fieldPrefix={`${conditional_config_items}[${index}]`}
                      />

                      <div
                        style={{
                          borderTop: "1px solid #dee2e6",
                          marginTop: "1rem",
                          marginBottom: "1rem",
                        }}
                      />

                      <ConditionalActionsFields
                        fieldPrefix={`${conditional_config_items}[${index}]`}
                      />

                      <div
                        style={{
                          borderTop: "1px solid #dee2e6",
                          marginTop: "1rem",
                          marginBottom: "1rem",
                        }}
                      />

                      <div>
                        <label
                          className="mb-0"
                          style={{ fontWeight: "600", fontSize: "14px" }}
                        >
                          {formatMessage({
                            defaultMessage: "Giới hạn thực thi",
                          })}
                        </label>

                        <div className="row">
                          <div className="form-group mb-0 col-6">
                            <Field
                              name={timeExecuteName(index)}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );
                                const shouldShowError =
                                  !!error &&
                                  (isTouched || form.submitCount > 0);

                                const condTimeValue = getIn(
                                  form.values,
                                  `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.cond_time}`
                                );
                                const condTimeType = getIn(
                                  form.values,
                                  `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.cond_time_type}`
                                );
                                const isSpecifiedDay = condTimeType === SPECIFIED_DAY;
                                const isDisabled = !!condTimeValue && isSpecifiedDay;

                                return (
                                  <div>
                                    <label className="col-form-label">
                                      {formatMessage({
                                        defaultMessage:
                                          "Thời gian giữa các lần thực thi",
                                      })}
                                    </label>
                                    <TimePicker
                                      format="HH:mm"
                                      placeholder="--:--"
                                      hideMinutes={(m) => m !== 0 && m !== 30}
                                      disabled={isDisabled}
                                      ranges={[]}
                                      editable={false}
                                      onChange={(value) => {
                                        form.setFieldValue(
                                          timeExecuteName(index),
                                          dateToTimeString(value)
                                        );
                                      }}
                                      onBlur={() =>
                                        form.setFieldTouched(
                                          timeExecuteName(index),
                                          true
                                        )
                                      }
                                      className={clsx(
                                        "custome_time-picker-form text-dark w-100",
                                        {
                                          "rs-picker-error": shouldShowError,
                                        }
                                      )}
                                      value={timeStringToDate(field.value)}
                                    />
                                    <FieldFeedbackLabel
                                      error={error}
                                      touched={shouldShowError}
                                    />
                                  </div>
                                );
                              }}
                            />
                          </div>

                          <div className="form-group mb-0 col-6">
                            <Field
                              name={dailyLimitName(index)}
                              render={({ field, form }) => {
                                const error = getIn(form.errors, field.name);
                                const isTouched = getIn(
                                  form.touched,
                                  field.name
                                );

                                // Check if cond_time field has value to disable this field
                                const condTimeValue = getIn(
                                  form.values,
                                  `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.cond_time}`
                                );
                                const condTimeType = getIn(
                                  form.values,
                                  `${conditional_config_items}[${index}].${AUTO_CONFIG_GROUP.cond_time_type}`
                                );
                                const isSpecifiedDay = condTimeType === SPECIFIED_DAY;
                                const isDisabled = !!condTimeValue && isSpecifiedDay;

                                return (
                                  <InputVertical
                                    field={field}
                                    form={{
                                      ...form,
                                      errors: { [field.name]: error },
                                      touched: { [field.name]: isTouched },
                                    }}
                                    label={formatMessage({
                                      defaultMessage:
                                        "Số lần thực thi tối đa mỗi ngày",
                                    })}
                                    type="number"
                                    placeholder={formatMessage({
                                      defaultMessage:
                                        "Nhập số lần thực thi tối đa mỗi ngày",
                                    })}
                                    min={1}
                                    max={48}
                                    disabled={isDisabled}
                                  />
                                );
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </SortListItem>
            </SortList>
          )}

          <button
            type="button"
            onClick={() => handleAdd(arrayHelpers)}
            className="btn btn-secondary w-100 mt-2"
          >
            <PlusIcon className="mr-2" />
            Thêm bộ điều kiện & hành động
          </button>
        </div>
      )}
    />
  );
};

export { ConditionalAdjustmentConfigList };
