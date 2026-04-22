import React, { useEffect } from "react";
import { useFormikContext } from "formik";

const SWITCH_SIZES = {
  default: { trackWidth: 44, trackHeight: 22, thumbSize: 18 },
  sm: { trackWidth: 28, trackHeight: 16, thumbSize: 12 },
};

const TRACK_PADDING = 2;


function SwitchTrack({ checked, isDisabled, size, ...inputProps }) {
  const sizes = SWITCH_SIZES[size] || SWITCH_SIZES.default;
  const { trackWidth, trackHeight, thumbSize } = sizes;
  const thumbTranslate = trackWidth - TRACK_PADDING * 2 - thumbSize;

  const wrapperClass = ["tw-inline-flex", "tw-items-center", inputProps.className].filter(Boolean).join(" ");
  const trackClass = [
    "tw-inline-block",
    "tw-relative",
    "tw-rounded-full",
    "tw-overflow-hidden",
    "tw-transition-all",
    "tw-duration-200",
    checked ? "tw-bg-primary" : "tw-bg-gray-300",
    isDisabled && "tw-cursor-not-allowed",
  ].filter(Boolean).join(" ");

  const { className, ...rest } = inputProps;

  return (
    <span className={wrapperClass}>
      <label className={isDisabled ? "tw-cursor-not-allowed tw-mb-0" : "tw-cursor-pointer tw-mb-0"}>
        <input
          type="checkbox"
          className="tw-sr-only"
          aria-checked={checked}
          checked={checked}
          disabled={isDisabled}
          {...rest}
        />
        <span
          className={trackClass}
          style={{
            width: trackWidth,
            minWidth: trackWidth,
            height: trackHeight,
            opacity: isDisabled ? 0.65 : 1,
          }}
          aria-hidden
        >
          <span
            className="tw-absolute tw-rounded-full tw-bg-white tw-shadow tw-ease-out"
            style={{
              width: thumbSize,
              height: thumbSize,
              top: TRACK_PADDING,
              left: TRACK_PADDING,
              transition: "transform 0.2s ease-out",
              transform: checked ? `translateX(${thumbTranslate}px)` : "translateX(0)",
            }}
            aria-hidden
          />
        </span>
      </label>
    </span>
  );
}

export function Switch({
  field,
  onChangeState,
  form,
  disabled = false,
  disableActions = false,
  isVariant,
  size = "default",
  className = "",
  ...props
}) {
  const { setFieldValue } = useFormikContext();
  const fieldName = field?.name;
  const fieldValue = field?.value;

  useEffect(() => {
    if (isVariant && typeof fieldValue !== "boolean") {
      setFieldValue(fieldName, true);
    }
  }, [isVariant, fieldName, fieldValue, setFieldValue]);

  useEffect(() => {
    if (disabled) {
      setFieldValue(fieldName, false);
    }
  }, [disabled, fieldName, setFieldValue]);

  const checked = Boolean(fieldValue);
  const isDisabled = Boolean(disableActions || disabled);

  return (
    <SwitchTrack
      name={fieldName}
      checked={checked}
      isDisabled={isDisabled}
      size={size}
      className={className}
      onBlur={field?.onBlur}
      onChange={(e) => {
        const next = e.target.checked;
        setFieldValue("__changed__", true);
        setFieldValue(fieldName, next);
        if (onChangeState) onChangeState(next);
      }}
      {...props}
    />
  );
}

export function SwitchStandalone({
  name,
  checked,
  onChange,
  disabled = false,
  size = "default",
  className = "",
  ...props
}) {
  const isDisabled = Boolean(disabled);

  return (
    <SwitchTrack
      name={name}
      checked={Boolean(checked)}
      isDisabled={isDisabled}
      size={size}
      className={className}
      onChange={(e) => onChange?.(e.target.checked)}
      {...props}
    />
  );
}
