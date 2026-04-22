import { Field, FieldArray, getIn, useFormikContext } from "formik";
import React, { useMemo } from "react";
import TimePicker from "rsuite/TimePicker";
import {
  FieldFeedbackLabel,
  InputVertical,
} from "../../../../../../_metronic/_partials/controls";
import { PlusIcon, TrashIcon } from "../../../icons";
import { dateToTimeString, timeStringToDate } from "../../../utils/dateUtils";
import { useIntl } from "react-intl";
import { ADS_RULE_SCRIPT, AUTO_CONFIG_GROUP } from "../AdsRuleScript";
import clsx from "clsx";

const BudgetScheduleList = ({ index, fieldPrefix, baseFieldName }) => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext();
  const { formatMessage } = useIntl();

  const basePath = useMemo(() => {
    return baseFieldName && index !== undefined
      ? `${baseFieldName}[${index}].${ADS_RULE_SCRIPT.budget_schedule_items}`
      : `${fieldPrefix}.${ADS_RULE_SCRIPT.budget_schedule_items}`;
  }, [baseFieldName, fieldPrefix, index]);

  const currentScheduleList = useMemo(() => {
    return (
      values?.[baseFieldName]?.[index]?.[
        ADS_RULE_SCRIPT.budget_schedule_items
      ] || []
    );
  }, [values, baseFieldName, index]);

  const getItemPath = (scheduleIndex, field) =>
    `${basePath}[${scheduleIndex}].${field}`;

  return (
    <FieldArray name={basePath}>
      {(arrayHelpers) => (
        <div>
          <div className="d-flex align-items-center justify-content-between mb-0">
            <label
              className="mb-0"
              style={{ fontWeight: "600", fontSize: "14px" }}
            >
              {formatMessage({
                defaultMessage: "Cài đặt theo mốc thời gian",
              })}
            </label>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                arrayHelpers.push({
                  [AUTO_CONFIG_GROUP.cond_time]: null,
                  [AUTO_CONFIG_GROUP.budget]: "",
                  [AUTO_CONFIG_GROUP.roas]: "",
                })
              }
            >
              <PlusIcon className="mr-2" />
              {formatMessage({ defaultMessage: "Thêm cài đặt" })}
            </button>
          </div>

          {currentScheduleList.length > 0 && (
            <div className="row">
              <div className="col-3">
                <label className="col-form-label">
                  {formatMessage({ defaultMessage: "Thời điểm" })}
                </label>
              </div>
              <div className="col-4">
                <label className="col-form-label">
                  {formatMessage({ defaultMessage: "Ngân sách" })}
                </label>
              </div>
              <div className="col-4">
                <label className="col-form-label">
                  {formatMessage({ defaultMessage: "ROI mục tiêu" })}
                </label>
              </div>
              <div className="col-1" />
            </div>
          )}

          {currentScheduleList.map((item, scheduleIndex) => (
            <div key={scheduleIndex} className="row mb-3">
              <div className="col-3">
                <Field
                  name={getItemPath(scheduleIndex, AUTO_CONFIG_GROUP.cond_time)}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);

                    return (
                      <div>
                        <TimePicker
                          format="HH:mm"
                          placeholder="--:--"
                          hideMinutes={(m) => m !== 0 && m !== 30}
                          ranges={[]}
                          editable={false}
                          onChange={(value) => {
                            setFieldValue(
                              getItemPath(
                                scheduleIndex,
                                AUTO_CONFIG_GROUP.cond_time
                              ),
                              dateToTimeString(value)
                            );
                          }}
                          onBlur={() =>
                            setFieldTouched(
                              getItemPath(
                                scheduleIndex,
                                AUTO_CONFIG_GROUP.cond_time
                              ),
                              true
                            )
                          }
                          className={clsx(
                            "custome_time-picker-form text-dark w-100",
                            {
                              "rs-picker-error": !!error && isTouched,
                            }
                          )}
                          value={timeStringToDate(
                            item?.[AUTO_CONFIG_GROUP.cond_time]
                          )}
                        />
                        <FieldFeedbackLabel error={error} touched={isTouched} />
                      </div>
                    );
                  }}
                />
              </div>

              {/* Budget */}
              <div className="col-4">
                <Field
                  name={getItemPath(scheduleIndex, AUTO_CONFIG_GROUP.budget)}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);

                    return (
                      <div>
                        <InputVertical
                          field={field}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          addOnRight="VNĐ"
                          type="number"
                          isCampaign={true}
                          placeholder={formatMessage({
                            defaultMessage: "Nhập ngân sách",
                          })}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div className="col-4">
                <Field
                  name={getItemPath(scheduleIndex, AUTO_CONFIG_GROUP.roas)}
                  render={({ field, form }) => {
                    const error = getIn(form.errors, field.name);
                    const isTouched = getIn(form.touched, field.name);

                    return (
                      <div>
                        <InputVertical
                          field={field}
                          form={{
                            ...form,
                            errors: { [field.name]: error },
                            touched: { [field.name]: isTouched },
                          }}
                          customFeedbackLabel={" "}
                          type="number"
                          decimalScale={1}
                          thousandSeparator={false}
                          placeholder={formatMessage({
                            defaultMessage: "Nhập ROI mục tiêu",
                          })}
                        />
                      </div>
                    );
                  }}
                />
              </div>

              <div
                className="col-1 d-flex align-items-center"
                style={{ height: "39px" }}
              >
                <button
                  type="button"
                  className="btn btn-link p-0"
                  style={{ color: "red" }}
                  disabled={currentScheduleList.length === 1}
                  onClick={() => arrayHelpers.remove(scheduleIndex)}
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}

          <p className="text-muted mt-2 mb-0" style={{ fontSize: 12 }}>
            {formatMessage({
              defaultMessage:
                "Hệ thống sẽ áp dụng ngân sách và ROI mục tiêu tại các mốc giờ đã cấu hình",
            })}
          </p>
        </div>
      )}
    </FieldArray>
  );
};

export { BudgetScheduleList };
