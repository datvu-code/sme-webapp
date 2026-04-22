import { useFormikContext } from "formik";
import React, { useRef } from "react";
import NumberFormat from 'react-number-format';
import { FieldFeedbackLabel } from "./FieldFeedbackLabel";

const getFieldCSSClasses = (touched, errors) => {
  const classes = [];
  if (touched && errors) {
    classes.push("border-is-invalid");
  }
  return classes.join(" ");
};

export function InputVerticalWithIncrease2({
  field, // { name, value, onChange, onBlur }
  form: { touched, errors, submitCount, values }, // also values, setXXXX, handleXXXX, dirty, isValid, status, etc.
  label,
  withFeedbackLabel = true,
  customFeedbackLabel,
  disabled = false,
  type = "text",
  required = false,
  addOnRight = "",
  slashValue = 0,
  slash = false,
  setValueZero = false,
  tooltip = "",
  countChar = false,
  maxChar,
  absolute = false,
  onChangedValue,
  onBlurChange,
  decimalScale = 0,
  ...props
}) {

  const _refSubmitCount = useRef(submitCount)
  const { setFieldValue } = useFormikContext();
  return (
    <>
      <div className="input-group" style={{ position: 'relative', width: '100%' }} >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'row', border: "1px solid #e4e6ef", borderRadius: "0.42rem", borderRadius: "4px" }} >
          <button className="btn" style={{ cursor: `${+values?.creationMethod == 1 ? 'not-allowed' : 'pointer'}`, width: 40, background: "#f7f7fa", borderRadius: "4px", borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
            type="button"
            onClick={e => {
              const v = Math.max(0, field.value - 1)
              !!onChangedValue && onChangedValue(v);
              setFieldValue(field.name, v)
            }}
            disabled={!field.value || disabled || +values?.creationMethod == 1}
          >-</button>
          <div style={{ flex: 1, borderLeft: "1px solid #e4e6ef", borderRight: "1px solid #e4e6ef" }} >
            <div className={`input-group ${getFieldCSSClasses(touched[field.name] || submitCount != _refSubmitCount.current, errors[field.name])}`} >
              <NumberFormat
                className={"form-control"}
                thousandSeparator={true}
                {...field}
                {...props}
                value={+values?.creationMethod == 1 ? 0 : field.value === undefined ? '' : field.value}
                disabled={disabled || +values?.creationMethod == 1}
                onChange={e => {
                  // !!onChangedValue && onChangedValue();
                }}
                onValueChange={value => {
                  !!onChangedValue && onChangedValue(value.value);
                  if (value.floatValue == undefined) {
                    !!setValueZero &&
                      setTimeout(() => {
                        setFieldValue(field.name, 0)
                      }, 100)
                  }

                  if (decimalScale == 0) {
                    if (!value.floatValue)
                      setFieldValue(field.name, value.floatValue)
                    else
                      setFieldValue(field.name, Math.floor(value.floatValue))
                  } else {
                    if (!value.floatValue)
                      setFieldValue(field.name, value.floatValue)
                    else
                      setFieldValue(field.name, value.floatValue)
                  }
                  setFieldValue('__changed__', true)
                }}
                suffix={slash ? ` / ${slashValue}` : ''}
                style={{ background: '#fff', border: 'none', textAlign: 'center' }}
                placeholder={slash ? `0 / ${slashValue}` : '--'}
                decimalScale={decimalScale}
                allowNegative={false}
              />
            </div>
          </div>
          <button className="btn" style={{ width: 40, background: "#f7f7fa", borderRadius: "4px", borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
            type="button"
            onClick={e => {
              const v = Math.min(999999, field.value + 1)
              !!onChangedValue && onChangedValue(!field.value ? 1 : v);
              if (!field.value)
                setFieldValue(field.name, 1)
              else {
                setFieldValue(field.name, v)
              }
            }}
            disabled={field.value >= 999999 || disabled || +values.creationMethod == 1}
          >+</button>
        </div>
        {withFeedbackLabel && (
          <FieldFeedbackLabel
            error={+values.creationMethod == 1 ? '' : errors[field.name]}
            touched={touched[field.name] || submitCount != _refSubmitCount.current}
            label={label}
            type={type}
            customFeedbackLabel={customFeedbackLabel}
            absolute={absolute}
          />
        )}
      </div>
    </>
  );
}
