import React from "react";
import "./css/Checkbox.css";

export function Checkbox({
  notAllow = null,
  isSelected,
  onChange,
  children,
  disabled,
  title,
  size = "checkbox-sm",
  radio = false,
  indeterminate = false,
}) {
  const checked = !!isSelected;
  const indeterminateChecked = indeterminate && isSelected;
  const showTick = checked && !indeterminate;
  const isSm = size === "checkbox-sm";
  const isMd = size === "checkbox-md";

  return (
    <>
      {/* <input type="checkbox" style={{ display: "none" }} /> */}
      <label
        className={`checkbox checkbox-single ui-checkbox tw-group ${indeterminate ? "ui-checkbox-inner-square" : ""} ${size} ${notAllow ? "notAllow" : ""} ${
          disabled ? "ui-checkbox-disabled tw-text-checkbox-disabled-text tw-opacity-60 tw-cursor-not-allowed" : ""
        }`}
      >
        <input type="checkbox" checked={isSelected} onChange={onChange} disabled={disabled} />
        {children}
        <span
          className={`
            tw-flex tw-shrink-0 tw-items-center tw-justify-center tw-rounded tw-border tw-transition-colors
            ${isSm ? "tw-w-4 tw-h-4" : isMd ? "tw-w-5 tw-h-5" : "tw-w-6 tw-h-6"}
            ${indeterminateChecked ? "tw-bg-white tw-border-line" : showTick ? "tw-bg-primary tw-border-primary" + (disabled ? "" : " group-hover:tw-bg-primary-hover group-hover:tw-border-primary-hover") : "tw-bg-white tw-border-line"}
            ${radio ? "tw-rounded-full" : ""}
            ${showTick ? `after:tw-content-[''] after:tw-block after:tw-border-0 after:tw-border-r-[1.5px] after:tw-border-b-[1.5px] after:tw-border-solid after:tw-border-r-white after:tw-border-b-white after:tw-rotate-45 after:tw--mt-0.5 ${isSm ? "after:tw-w-1 after:tw-h-2" : isMd ? "after:tw-w-1 after:tw-h-2.5" : "after:tw-w-1.5 after:tw-h-3"}` : ""}
            ${indeterminateChecked ? `after:tw-content-[''] after:tw-block after:tw-w-2 after:tw-h-2 after:tw-rounded-sm after:tw-bg-primary after:tw-border-0 after:tw-border-none ${!disabled ? "group-hover:after:tw-bg-primary-hover" : ""}` : ""}
          `}
          style={radio ? { border: "1px solid #ddd" } : {}}
        />
        &ensp;{title}
      </label>
    </>
  );
}

export function Checkbox3Status({
  notAllow = null,
  isSelected,
  onChange,
  children,
  disabled,
  title,
  size = "checkbox-lg",
  radio = false,
}) {
  const isChecked = !!isSelected;
  const isPending = isSelected === 1;
  const showTick = isChecked && !isPending;
  const isLg = size === "checkbox-lg";

  return (
    <>
      <input type="checkbox" style={{ display: "none" }} />
      <label
        className={`checkbox tw-group ${isPending ? "checkbox-pending" : ""} checkbox-single ui-checkbox ${size} ${notAllow ? "notAllow" : ""} ${
          disabled ? "ui-checkbox-disabled tw-text-checkbox-disabled-text tw-opacity-60 tw-cursor-not-allowed" : ""
        }`}
      >
        <input type="checkbox" checked={isChecked} onChange={onChange} disabled={disabled} />
        {children}
        <span
          className={`
            tw-flex tw-shrink-0 tw-items-center tw-justify-center tw-rounded tw-border tw-transition-colors tw-text-white
            ${isLg ? "tw-w-6 tw-h-6" : "tw-w-4 tw-h-4"}
            ${showTick ? "tw-bg-primary tw-border-primary" + (disabled ? "" : " group-hover:tw-bg-primary-hover group-hover:tw-border-primary-hover") : isChecked ? "tw-bg-primary tw-border-primary tw-text-white" + (disabled ? "" : " group-hover:tw-bg-primary-hover group-hover:tw-border-primary-hover") : "tw-bg-white tw-border-line tw-text-transparent"}
            ${radio ? "tw-rounded-full" : ""}
            ${showTick ? `after:tw-content-[''] after:tw-block after:tw-border-0 after:tw-border-r-[1.5px] after:tw-border-b-[1.5px] after:tw-border-solid after:tw-border-r-white after:tw-border-b-white after:tw-rotate-45 after:tw--mt-0.5 ${isLg ? "after:tw-w-1.5 after:tw-h-3" : "after:tw-w-1 after:tw-h-2"}` : ""}
            ${isPending ? "after:tw-content-[''] after:tw-block after:tw-w-2 after:tw-h-0.5 after:tw-bg-white after:tw-rounded-full" : ""}
          `}
          style={radio ? { border: "1px solid #ddd" } : {}}
        />
        &ensp;{title}
      </label>
    </>
  );
}
