import React from "react";
import { useFormikContext } from "formik";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import clsx from "clsx";
import "./css/RadioGroup.css";


function RadioGroupOptions({
  name,
  value,
  disabled,
  options = [],
  size,
  itemClassname,
  onChange,
}) {
  return options.map((_op) => (
    <label
      style={{ cursor: disabled ? "no-drop" : "pointer" }}
      key={`op-${_op.value}`}
      className={clsx("radio", size === "lg" && "radio-lg", itemClassname)}
    >
      <input
        type="radio"
        disabled={disabled}
        name={name}
        value={_op.value}
        checked={value === _op.value}
        onChange={(e) => onChange(_op?.value)}
      />
      <span />
      {_op.label}
      {!!_op?.sub && (
        <>
          <br />
          {_op.sub}
        </>
      )}
      {!!_op?.tooltip && (
        <OverlayTrigger overlay={<Tooltip>{_op.tooltip}</Tooltip>}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="currentColor"
            className="ml-1 bi bi-info-circle"
            viewBox="0 0 16 16"
          >
            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
            <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
          </svg>
        </OverlayTrigger>
      )}
    </label>
  ));
}

export function RadioGroup({
  field: { name, value, onChange, onBlur },
  form,
  label,
  options = [],
  required = false,
  disabled = false,
  onChangeState,
  onChangeOption,
  isCenter = false,
  direction = "row",
  className = "",
  isCustom = false,
  itemClassname = "",
  size,
}) {
  const { setFieldValue } = useFormikContext();

  const handleChange = (nextValue) => {
    console.log(nextValue)
    setFieldValue("__changed__", true);
    if (onChangeState) onChangeState(nextValue);
    if (onChangeOption) onChangeOption(nextValue);
    if (!onChangeOption) setFieldValue(name, nextValue);
  };

  return (
    <div className={isCenter ? "" : `form-group ${className}`}>
      {label && (
        <label className="col-form-label">
          {label}
          {!!required && <span className="text-danger"> *</span>}
        </label>
      )}
      <div
        className={clsx(
          "radio-inline ui-radio-group",
          { "flex-column": direction === "column" },
          disabled && "ui-radio-group-disabled"
        )}
        style={{ gap: isCustom ? "40px" : "0px" }}
      >
        <RadioGroupOptions
          name={name}
          value={value}
          disabled={disabled}
          options={options}
          size={size}
          itemClassname={itemClassname}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}

export function RadioGroupStandalone({
  name,
  value,
  onChange,
  label,
  options = [],
  required = false,
  disabled = false,
  isCenter = false,
  direction = "row",
  className = "",
  isCustom = false,
  itemClassname = "",
  size,
}) {
  return (
    <div className={isCenter ? "" : `form-group ${className}`}>
      {label && (
        <label className="col-form-label">
          {label}
          {!!required && <span className="text-danger"> *</span>}
        </label>
      )}
      <div
        className={clsx(
          "radio-inline ui-radio-group",
          { "flex-column": direction === "column" },
          disabled && "ui-radio-group-disabled"
        )}
        style={{ gap: isCustom ? "40px" : "0px" }}
      >
        <RadioGroupOptions
          name={name}
          value={value}
          disabled={disabled}
          options={options}
          size={size}
          itemClassname={itemClassname}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
