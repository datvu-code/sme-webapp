import React from "react";
import { Field } from "formik";
import DatePicker from "rsuite/DatePicker";
import { ReSelectStandalone } from "../../../../../ui/common";
import { POINT_EXPIRY_TYPES, getPointExpiryOptions } from "../../const";

const PointConfig = ({ values, errors, touched, formatMessage, setFieldValue, setFieldTouched }) => {
  const expiryOptions = getPointExpiryOptions(formatMessage);

  const pointExpiryTypeValue = typeof values?.pointExpiryType === "object"
    ? values.pointExpiryType?.value
    : values?.pointExpiryType;

  const isYearlySelected = pointExpiryTypeValue === POINT_EXPIRY_TYPES.yearly;

  return (
    <div className="mb-6">
      <div className="form-group mb-0 row align-items-start">
        <div className="col-3">
          <label
            className="col-form-label"
            style={{ fontWeight: 500 }}
            htmlFor="pointExpiryType"
          >
            {formatMessage({ defaultMessage: "Kỳ hạn sử dụng điểm" })}
          </label>
          <div className="pr-4">
            Thiết lập kỳ hạn giúp thúc đẩy khách hàng của bạn sử dụng điểm sớm, minh bạch về thời hạn điểm.
          </div>
        </div>
        <div className="col-3">
          <Field name="pointExpiryType">
            {({ field, form }) => (
              <ReSelectStandalone
                options={expiryOptions}
                placeholder={formatMessage({ defaultMessage: "Chọn kỳ hạn sử dụng điểm" })}
                isClearable={false}
                value={expiryOptions.find((opt) => opt.value === pointExpiryTypeValue) ?? null}
                onChange={(selectedOption) => {
                  form.setFieldValue(field.name, selectedOption);
                  if (selectedOption?.value === POINT_EXPIRY_TYPES.never) {
                    form.setFieldValue("expiredAt", null);
                  }
                }}
              />
            )}
          </Field>
        </div>
      </div>
      {isYearlySelected && (
        <div className="form-group mb-0 row align-items-start mt-4">
          <div className="col-3"></div>
          <div className="col-3">
            <Field name="expiredAt">
              {({ field, form }) => (
                <DatePicker
                  format="dd/MM/yyyy HH:mm"
                  value={field.value || null}
                  placeholder={formatMessage({ defaultMessage: "Chọn ngày hết hạn" })}
                  className="select-report-custom w-100"
                  onChange={(date) => {
                    field.onChange({
                      target: {
                        name: field.name,
                        value: date
                      }
                    });
                  }}
                  onBlur={field.onBlur}
                />
              )}
            </Field>
            {errors.expiredAt && (touched.expiredAt || values?.expiredAt) && (
              <div className="text-danger mt-1" style={{ fontSize: 14 }}>{errors.expiredAt}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PointConfig;
