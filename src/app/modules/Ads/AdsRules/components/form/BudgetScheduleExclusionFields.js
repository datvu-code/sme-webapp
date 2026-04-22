import { Field, getIn, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import { FieldFeedbackLabel } from "../../../../../../_metronic/_partials/controls";
import { RadioGroup } from "../../../../../../_metronic/_partials/controls/forms/RadioGroup";
import {
  appliedDaysOptions,
  AUTO_BUDGET_CONFIG_CYCLE,
  SPECIFIED_DAY,
} from "../../constants";
import { AUTO_CONFIG_GROUP } from "../AdsRuleScript";
import MultiSelectChips from "../MultiSelectChips";

const BudgetScheduleExclusionFields = ({
  fieldPrefix,
  excludeMonthOptions,
  excludeWeekOptions,
  excludeDayOptions,
  cycleOptions = AUTO_BUDGET_CONFIG_CYCLE,
  baseFieldName,
  index,
  description,
}) => {
  const { formatMessage } = useIntl();
  const { values } = useFormikContext();

  const currentConditionTimeType =
    baseFieldName && index !== undefined
      ? values[baseFieldName]?.[index]?.[AUTO_CONFIG_GROUP.cond_time_type]
      : values[fieldPrefix]?.[AUTO_CONFIG_GROUP.cond_time_type];

  const isSpecifiedDay = currentConditionTimeType === SPECIFIED_DAY;

  return (
    <>
      <div className="form-group mb-0">
        <label
          className="col-form-label d-flex align-items-center"
          style={{ fontWeight: "600", fontSize: "14px" }}
        >
          {formatMessage({ defaultMessage: "Chu kỳ áp dụng" })}
        </label>
        <Field
          name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.cond_time_type}`}
          component={RadioGroup}
          isCenter
          customFeedbackLabel={" "}
          options={cycleOptions}
        />
      </div>

      {isSpecifiedDay && (
        <>
          <div className="form-group mb-0">
            <label className="col-form-label">
              {formatMessage({ defaultMessage: "Chọn ngày áp dụng" })}
            </label>
            <Field
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.applied_days}`}
              render={({ field, form }) => {
                const error = getIn(form.errors, field.name);
                const isTouched = getIn(form.touched, field.name);
                // Show error if field is touched or form has been submitted
                const shouldShowError = isTouched || form.submitCount > 0;

                return (
                  <div>
                    <MultiSelectChips
                      field={field}
                      form={form}
                      options={appliedDaysOptions()}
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

          <p className="text-muted mt-3 mb-0" style={{ fontSize: "12px" }}>
            {formatMessage({
              defaultMessage: "Quy tắc chỉ được áp dụng cho ngày đã chọn",
            })}
          </p>

          {/* <div className="form-group mb-0">
            <label className="col-form-label d-flex align-items-center">
              <ClockIcon className="mr-2" />
              {formatMessage({ defaultMessage: "Khung giờ áp dụng" })}
            </label>
            <FieldArray
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.applied_times}`}
              render={(arrayHelpers) => {
                const appliedTimesList =
                  baseFieldName && index !== undefined
                    ? values[baseFieldName]?.[index]?.[
                        AUTO_CONFIG_GROUP.applied_times
                      ] || []
                    : values[fieldPrefix]?.[AUTO_CONFIG_GROUP.applied_times] ||
                      [];

                return (
                  <div>
                    {appliedTimesList.map((_, timeIndex) => (
                      <div key={timeIndex} className="d-flex mb-2">
                        <TimeRangePickerField
                          fieldName={`${fieldPrefix}.${AUTO_CONFIG_GROUP.applied_times}[${timeIndex}].start_time`}
                          timeValue={appliedTimesList[timeIndex]?.start_time}
                          timeType="start"
                          relatedTime={appliedTimesList[timeIndex]?.end_time}
                          timeList={appliedTimesList}
                          timeIndex={timeIndex}
                          fieldPrefix={fieldPrefix}
                          arrayFieldName={AUTO_CONFIG_GROUP.applied_times}
                          setFieldValue={setFieldValue}
                          setFieldTouched={setFieldTouched}
                        />
                        <p
                          className="mx-2"
                          style={{ height: "39px", lineHeight: "39px" }}
                        >
                          {formatMessage({ defaultMessage: "đến" })}
                        </p>
                        <TimeRangePickerField
                          fieldName={`${fieldPrefix}.${AUTO_CONFIG_GROUP.applied_times}[${timeIndex}].end_time`}
                          timeValue={appliedTimesList[timeIndex]?.end_time}
                          timeType="end"
                          relatedTime={appliedTimesList[timeIndex]?.start_time}
                          timeList={appliedTimesList}
                          timeIndex={timeIndex}
                          fieldPrefix={fieldPrefix}
                          arrayFieldName={AUTO_CONFIG_GROUP.applied_times}
                          setFieldValue={setFieldValue}
                          setFieldTouched={setFieldTouched}
                        />
                        <button
                          type="button"
                          onClick={() => arrayHelpers.remove(timeIndex)}
                          className="btn btn-link p-0 ml-2"
                          style={{
                            color: "red",
                            height: "39px",
                            lineHeight: "35px",
                          }}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        arrayHelpers.push({
                          start_time: null,
                          end_time: null,
                        })
                      }
                      className="btn btn-secondary btn-sm mt-2"
                    >
                      <PlusIcon className="mr-2" />
                      {formatMessage({
                        defaultMessage: "Thêm khung",
                      })}
                    </button>
                  </div>
                );
              }}
            />
          </div> */}
        </>
      )}

      {!isSpecifiedDay && (
        <>
          <div className="form-group mb-0">
            <label className="col-form-label">
              {formatMessage({ defaultMessage: "Ngoại trừ tháng" })}
            </label>
            <Field
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_months}`}
              component={MultiSelectChips}
              options={excludeMonthOptions}
            />
          </div>

          <div className="form-group mb-0">
            <label className="col-form-label">
              {formatMessage({ defaultMessage: "Ngoại trừ thứ" })}
            </label>
            <Field
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_weekdays}`}
              component={MultiSelectChips}
              options={excludeWeekOptions}
            />
          </div>

          <div className="form-group mb-0">
            <label className="col-form-label">
              {formatMessage({ defaultMessage: "Ngoại trừ ngày" })}
            </label>
            <Field
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_days}`}
              component={MultiSelectChips}
              options={excludeDayOptions}
            />
          </div>

          <p className="text-muted mt-3 mb-0" style={{ fontSize: "12px" }}>
            {description}
          </p>

          {/* <div className="form-group mb-0">
            <label className="col-form-label d-flex align-items-center">
              <ClockIcon className="mr-2" />
              {formatMessage({ defaultMessage: "Ngoại trừ giờ" })}
            </label>
            <FieldArray
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_hours}`}
              render={(arrayHelpers) => {
                const excludeTimeList =
                  baseFieldName && index !== undefined
                    ? values[baseFieldName]?.[index]?.[
                        AUTO_CONFIG_GROUP.ignore_hours
                      ] || []
                    : values[fieldPrefix]?.[AUTO_CONFIG_GROUP.ignore_hours] ||
                      [];

                return (
                  <div>
                    {excludeTimeList.map((_, timeIndex) => (
                      <div key={timeIndex} className="d-flex mb-2">
                        <TimeRangePickerField
                          fieldName={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_hours}[${timeIndex}].start_time`}
                          timeValue={excludeTimeList[timeIndex]?.start_time}
                          timeType="start"
                          relatedTime={excludeTimeList[timeIndex]?.end_time}
                          timeList={excludeTimeList}
                          timeIndex={timeIndex}
                          fieldPrefix={fieldPrefix}
                          arrayFieldName={AUTO_CONFIG_GROUP.ignore_hours}
                          setFieldValue={setFieldValue}
                          setFieldTouched={setFieldTouched}
                          showOnBlur={true}
                        />
                        <p
                          className="mx-2"
                          style={{ height: "39px", lineHeight: "39px" }}
                        >
                          {formatMessage({ defaultMessage: "đến" })}
                        </p>
                        <TimeRangePickerField
                          fieldName={`${fieldPrefix}.${AUTO_CONFIG_GROUP.ignore_hours}[${timeIndex}].end_time`}
                          timeValue={excludeTimeList[timeIndex]?.end_time}
                          timeType="end"
                          relatedTime={excludeTimeList[timeIndex]?.start_time}
                          timeList={excludeTimeList}
                          timeIndex={timeIndex}
                          fieldPrefix={fieldPrefix}
                          arrayFieldName={AUTO_CONFIG_GROUP.ignore_hours}
                          setFieldValue={setFieldValue}
                          setFieldTouched={setFieldTouched}
                          showOnBlur={true}
                        />
                        <button
                          type="button"
                          onClick={() => arrayHelpers.remove(timeIndex)}
                          className="btn btn-link p-0 ml-2"
                          style={{
                            color: "red",
                            height: "39px",
                            lineHeight: "35px",
                          }}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        arrayHelpers.push({
                          start_time: null,
                          end_time: null,
                        })
                      }
                      className="btn btn-secondary btn-sm mt-2"
                    >
                      <PlusIcon className="mr-2" />
                      {formatMessage({
                        defaultMessage: "Thêm khung",
                      })}
                    </button>
                    <p
                      className="text-muted mt-2 mb-0"
                      style={{ fontSize: "12px" }}
                    >
                      {description}
                    </p>
                  </div>
                );
              }}
            />
          </div> */}
        </>
      )}
    </>
  );
};

export { BudgetScheduleExclusionFields };
