import { useFormikContext } from "formik";
import React, { useRef, useState } from "react";
import NumberFormat from 'react-number-format';
import OutsideClickHandler from 'react-outside-click-handler';
import { FieldFeedbackLabel } from "./FieldFeedbackLabel";

const getFieldCSSClasses = (touched, errors) => {
  const classes = [];
  if (touched && errors) {
    classes.push("border-is-invalid");
  }
  return classes.join(" ");
};

export function InputSelectAddons({
  absolute = false,
  addOnRight = "đ",
  clearUnit,
  countChar = false,
  customFeedbackLabel,
  decimalScale = 0,
  disabled = false,
  disableUnit = false,
  field,
  form: { touched, errors, submitCount, },
  keyUnit = "",
  label,
  maxChar,
  onBlurChange,
  onFocusChangeValue,
  onChange,
  onChangeValue,
  placeholders = "",
  required = false,
  tooltip = "",
  type = "text",
  unitOptions = [],
  withFeedbackLabel = true,
  allowNegative = false,
  keepValue = false,
  ...props
}) {
  const _refSubmitCount = useRef(submitCount)
  const { setFieldValue, values } = useFormikContext();
  const [showAddons, setShowAddons] = useState(false);

  return (
    <>
      {label && <label className="col-form-label">{label}</label>}
      <div className="input-group" style={{ position: 'relative', width: '100%' }} >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'row' }} >
          <div className={`input-group ${getFieldCSSClasses(touched[field.name] || submitCount != _refSubmitCount.current, errors[field.name])}`} >
            <NumberFormat
              className={"form-control"}
              thousandSeparator={true}
              {...field}
              {...props}
              disabled={disabled}
              onChange={e => {
                onChange && onChange(Number(e.currentTarget.value.replaceAll(",", "")));
              }}
              onValueChange={value => {
                !!onChangeValue && onChangeValue(value.value)
                if (decimalScale == 0) {
                  if (!value.floatValue)
                    setFieldValue(field.name, value.floatValue || 0)
                  else
                    setFieldValue(field.name, Math.floor(value.floatValue) || 0)
                } else {
                  if (!value.floatValue)
                    setFieldValue(field.name, value.floatValue || 0)
                  else
                    setFieldValue(field.name, value.floatValue || 0)
                }
                setFieldValue('__changed__', true)
              }}
              {...placeholders}
              decimalScale={decimalScale}
              allowNegative={allowNegative}
            />
            {unitOptions?.length > 0 ? (
              <>
                <button
                  style={{ background: '#F7F7FA', borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                  className="btn btn-outline-secondary dropdown-toggle pl-3 pr-2"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  disabled={disableUnit}
                  onClick={() => !disableUnit && setShowAddons(true)}
                >
                  {values[keyUnit || `${field?.name}-unit`]?.label || addOnRight}
                </button>
                <OutsideClickHandler onOutsideClick={() => setShowAddons(false)}>
                  <ul className="dropdown-menu dropdown-menu-end" style={{ display: showAddons ? 'block' : 'none', left: 'unset', right: 0, minWidth: '30%' }}>
                    {unitOptions?.map(
                      (_option, index) => (
                        <li key={`unit-option-${index}`}>
                          <a
                            className="dropdown-item"
                            href="#"
                            onClick={e => {
                              e.preventDefault();

                              setFieldValue('__changed__', true)
                              setShowAddons(false);
                              if (!keepValue)
                                setFieldValue(field.name, 0);
                              setFieldValue(keyUnit || `${field?.name}-unit`, _option);
                            }}
                          >
                            {_option?.label}
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                </OutsideClickHandler>
              </>
            ) : (
              !clearUnit && (
                <span
                  className="input-group-text"
                  id="basic-addon2"
                  style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: 'none' }}
                >
                  {addOnRight}
                </span>
              )

            )}
          </div>

        </div>
        {withFeedbackLabel && (
          <FieldFeedbackLabel
            error={errors[field.name]}
            touched={touched[field.name] || submitCount != _refSubmitCount.current}
            label={label}
            type={type}
            customFeedbackLabel={customFeedbackLabel}
            absolute={absolute}
          />
        )}
      </div >
    </>
  );
}
