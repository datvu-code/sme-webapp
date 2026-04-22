import { Field, FieldArray, getIn, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import TimePicker from "rsuite/TimePicker";
import { RadioGroup } from "../../../../../../_metronic/_partials/controls/forms/RadioGroup";
import { FieldFeedbackLabel } from "../../../../../../_metronic/_partials/controls";
import { ClockIcon, PlusIcon, TrashIcon } from "../../../icons";
import {
  dateToTimeString,
  timeStringToDate,
  disabledStartHours,
  disabledStartMinutes,
  disabledEndHours,
  disabledEndMinutes,
} from "../../../utils";
import {
  appliedDaysOptions,
  AUTO_BUDGET_CONFIG_CYCLE,
  SPECIFIED_DAY,
} from "../../constants";
import MultiSelectChips from "../MultiSelectChips";
import { AUTO_CONFIG_GROUP } from "../AdsRuleScript";
import clsx from "clsx";

// Reusable TimePicker component for time range fields
const TimeRangePickerField = ({
  fieldName,
  timeValue,
  timeType,
  relatedTime,
  timeList,
  timeIndex,
  fieldPrefix,
  arrayFieldName,
  setFieldValue,
  setFieldTouched,
  showOnBlur = false,
  disabled = false,
}) => {
  const isStart = timeType === "start";

  return (
    <Field
      name={fieldName}
      render={({ field, form }) => {
        const error = getIn(form.errors, field.name);
        const isTouched = getIn(form.touched, field.name);

        return (
          <div>
            <TimePicker
              format="HH:mm"
              placeholder="--:--"
              editable={false}
              disabled={disabled}
              ranges={[]}
              hideMinutes={(minute) => minute !== 0 && minute !== 30}
              disabledHours={(hour) => {
                if (isStart) {
                  return disabledStartHours(hour, relatedTime);
                }
                return disabledEndHours(hour, relatedTime);
              }}
              disabledMinutes={(minute, hour) => {
                if (isStart) {
                  return disabledStartMinutes(minute, hour, relatedTime);
                }
                return disabledEndMinutes(minute, hour, relatedTime);
              }}
              value={timeStringToDate(timeValue)}
              className={clsx("custome_time-picker-form text-dark", {
                "rs-picker-error": !!error && isTouched,
              })}
              onChange={(value) => {
                const timeValueStr = dateToTimeString(value);
                const updatedList = [...timeList];
                updatedList[timeIndex] = {
                  ...updatedList[timeIndex],
                  [isStart ? "start_time" : "end_time"]: timeValueStr,
                };
                setFieldValue(`${fieldPrefix}.${arrayFieldName}`, updatedList);
              }}
            />
            <div style={{ maxWidth: "220px" }}>
              <FieldFeedbackLabel error={error} touched={isTouched} />
            </div>
          </div>
        );
      }}
    />
  );
};

const ConditionScheduleExclusionFields = ({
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
  const { values, setFieldValue, setFieldTouched } = useFormikContext();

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

          <div className="form-group mb-0">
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

                const condTime =
                  baseFieldName && index !== undefined
                    ? values[baseFieldName]?.[index]?.[
                        AUTO_CONFIG_GROUP.cond_time
                      ]
                    : values[fieldPrefix]?.[AUTO_CONFIG_GROUP.cond_time];

                // Check if cond_time has value
                const isCondTimeDisabled = !!condTime;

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
                          disabled={isCondTimeDisabled}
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
                          disabled={isCondTimeDisabled}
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
                          disabled={isCondTimeDisabled}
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
                      disabled={isCondTimeDisabled}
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
            <p className="text-muted mt-2 mb-0" style={{ fontSize: "12px" }}>
              {formatMessage({
                defaultMessage: "Quy tắc chỉ được áp dụng trong khung giờ này",
              })}
            </p>
          </div>

          <div className="form-group mb-0" style={{ width: "219px" }}>
            <label className="col-form-label d-flex align-items-center">
              <ClockIcon className="mr-2" />
              {formatMessage({ defaultMessage: "Giờ áp dụng" })}
            </label>
            <Field
              name={`${fieldPrefix}.${AUTO_CONFIG_GROUP.cond_time}`}
              render={({ field, form }) => {
                const error = getIn(form.errors, field.name);
                const isTouched = getIn(form.touched, field.name);

                const appliedTimesList =
                  baseFieldName && index !== undefined
                    ? values[baseFieldName]?.[index]?.[
                        AUTO_CONFIG_GROUP.applied_times
                      ] || []
                    : values[fieldPrefix]?.[AUTO_CONFIG_GROUP.applied_times] ||
                      [];

                const hasAppliedTimesValue = appliedTimesList.some(
                  (item) => item?.start_time && item?.end_time
                );

                return (
                  <div>
                    <TimePicker
                      format="HH:mm"
                      placeholder="--:--"
                      ranges={[]}
                      hideMinutes={(m) => m !== 0 && m !== 30}
                      disabled={hasAppliedTimesValue}
                      onChange={(value) => {
                        setFieldValue(
                          `${fieldPrefix}.${AUTO_CONFIG_GROUP.cond_time}`,
                          dateToTimeString(value)
                        );

                        setFieldValue(
                          `${fieldPrefix}.${AUTO_CONFIG_GROUP.daily_limit}`,
                          ""
                        );

                        setFieldValue(
                          `${fieldPrefix}.${AUTO_CONFIG_GROUP.time_interval_execute}`,
                          null
                        );
                      }}
                      onBlur={() =>
                        setFieldTouched(
                          `${fieldPrefix}.${AUTO_CONFIG_GROUP.cond_time}`,
                          true
                        )
                      }
                      className={clsx(
                        "custome_time-picker-form text-dark w-100",
                        {
                          "rs-picker-error": !!error && isTouched,
                        }
                      )}
                      value={timeStringToDate(field.value)}
                    />
                    <FieldFeedbackLabel error={error} touched={isTouched} />
                  </div>
                );
              }}
            />
          </div>
          <p className="text-muted mt-2 mb-0" style={{ fontSize: "12px" }}>
            {formatMessage({
              defaultMessage: "Quy tắc chỉ được áp dụng vào mốc thời gian này",
            })}
          </p>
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

          <div className="form-group mb-0">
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
                          className="mx-2 mb-0"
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
          </div>
        </>
      )}
    </>
  );
};

export { ConditionScheduleExclusionFields };
