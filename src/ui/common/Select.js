import React, { useMemo, useRef } from "react";
import { useFormikContext } from "formik";
import { FieldFeedbackLabel } from "@/_metronic/_partials/controls/forms/FieldFeedbackLabel";
import { useIntl } from "react-intl";

import Select, { components } from "react-select";
import CreatableSelect from "react-select/creatable";

const SELECT_THEME = {
  border: {
    default: "#D9D9D9",
    focus: "#ED764D",
    filled: "#D9D9D9",
    error: "#f14336",
  },
  placeholder: "#B1B5BA",
  background: "#FFFFFF",
  value: "#40464D",
  icon: "#000000A6", 
  optionHover: "#0000000A", 
  optionSelectedColor: "#000000E0", 
  multiValue: {
    background: "#0000000D",
    border: "#D9D9D9",
    borderRadius: 4,
  },
  paddingControl: 10,
  gapLabelInput: 8,
  gapInputHelper: 8,
  gapVertical: 0,
  borderRadius: 4,
  size: {
    large: { height: 40, fontSize: 16 },
    default: { height: 32, fontSize: 14 },
    medium: { height: 36, fontSize: 14 },
  },
};

const Menu = (props) => (
  <components.Menu {...props}>
    {props.children}
  </components.Menu>
);

const CustomArrow = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down-icon lucide-chevron-down"><path d="m6 9 6 6 6-6"/></svg>
);

const DropdownIndicator = (props) => (
  <components.DropdownIndicator {...props}>
    <CustomArrow />
  </components.DropdownIndicator>
);

const CustomClearIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const ClearIndicator = (props) => (
  <components.ClearIndicator {...props}>
    <CustomClearIcon />
  </components.ClearIndicator>
);

export function ReSelectVertical({
  field,
  form: { touched, errors, submitCount },
  label,
  withFeedbackLabel = true,
  type = "text",
  customFeedbackLabel,
  children,
  options = [],
  required = false,
  cols = ['col-3', 'col-9'],
  isClearable = true,
  isCreatable = false,
  onChanged = null,
  style = {},
  isFormGroup = true,
  hideText,
  isForUT02 = false,
  size = "default", // 'large' | 'default' | 'medium'
  isMulti = false,
  isMapValue = false,
  onBlur,
  zIndexMenu = 100,
  ...props
}) {
  const _refSubmitCount = useRef(submitCount);
  const { setFieldValue, setFieldTouched } = useFormikContext();
  const { formatMessage } = useIntl();
  const isTouched = submitCount !== _refSubmitCount.current || touched[field.name];

  const sizeConfig = SELECT_THEME.size[size] || SELECT_THEME.size.default;
  const controlHeight = sizeConfig.height;
  const controlFontSize = sizeConfig.fontSize;
  const hasError = Boolean(errors[field.name] && isTouched);
  const hasValue = isMulti
    ? Array.isArray(field.value) && field.value.length > 0
    : Boolean(field.value);

  const placeholders = useMemo(() => {
    if (!!hideText) {
      return {
        placeholder: `${hideText}`
      }
    }
    if (!!label) {
      return {
        placeholder: `${formatMessage({ defaultMessage: 'Chọn' })} ${label.toLowerCase()}`
      }
    }
    return {}
  }, [label, hideText, formatMessage])

  const selectedValue = useMemo(() => {
    if (!isMapValue) return field.value || null;
  
    if (isMulti) {
      const values = Array.isArray(field.value)
        ? field.value
        : field.value != null
          ? [field.value]
          : [];
  
      return options.filter(opt =>
        values.map(String).includes(String(opt.value))
      );
    }
  
    return options.find(opt =>
      String(opt.value) === String(field.value)
    ) || null;
  }, [field.value, options, isMulti, isMapValue]);


  const Container = isCreatable ? CreatableSelect : Select

  return (
    <div
      className={isFormGroup ? "tw-w-full" : ""}
      style={props.hideBottom ? { marginBottom: 0, ...style } : { marginBottom: SELECT_THEME.gapVertical, ...style }}
    >
      <style>{`
        .ui-select-v__control:hover { border-color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__dropdown-indicator:hover { color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__clear-indicator:hover { color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__multi-value__remove:hover { background-color: ${SELECT_THEME.optionHover} !important; color: ${SELECT_THEME.border.focus} !important; }
      `}</style>
      {label && (
        <label className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-2">
          {label}
          {!!required && <span className="tw-text-red-500 tw-ml-0.5">*</span>}
        </label>
      )}
      <Container
        options={options}
        components={
          props?.isRequiredMaxOptions ? {} : { Menu, DropdownIndicator, ClearIndicator }
        }
        classNamePrefix="ui-select-v"
        theme={(theme) => ({
          ...theme,
          colors: {
            ...theme.colors,
            primary: SELECT_THEME.optionHover,
            primary25: SELECT_THEME.optionHover,
            primary50: SELECT_THEME.optionHover,
          },
        })}
        {...field}
        {...props}
        menuPortalTarget={document.body}
        menuPosition="absolute"
        value={selectedValue}
        isOptionDisabled={(option) => option.disabled}
        onChange={(value) => {
          let finalValue = value;
          
          if (isMapValue) {
            if (isMulti) {

              finalValue = value?.map(item => item.value) || [];
            } else {
              finalValue = value?.value;
            }
          }
          setFieldValue(field.name, finalValue);
          !!onChanged && onChanged(finalValue);
        }}
        styles={{
          control: (base, state) => {
            let borderColor = SELECT_THEME.border.default;
            if (hasError) borderColor = SELECT_THEME.border.error;
            else if (state.isFocused) borderColor = SELECT_THEME.border.focus;
            else if (hasValue) borderColor = SELECT_THEME.border.filled;
            return {
              ...base,
              minHeight: controlHeight,
              ...(isMulti ? {} : { height: controlHeight }),
              border: `1px solid ${borderColor}`,
              borderRadius: SELECT_THEME.borderRadius,
              boxShadow: "none",
              backgroundColor: SELECT_THEME.background,
              boxSizing: "border-box",
              ...props?.controlStyle,
            };
          },
          valueContainer: (base) => ({
            ...base,
            paddingLeft: SELECT_THEME.paddingControl,
            paddingRight: SELECT_THEME.paddingControl,
            paddingTop: isMulti ? 1 : base.paddingTop,
            paddingBottom: isMulti ? 1 : base.paddingBottom,
            ...(isMulti
              ? {
                  flexWrap: "wrap",
                  gap: "6px",
                }
              : {}),
          }),
          input: (base) => ({
            ...base,
            margin: 0,
            padding: 0,
            fontSize: controlFontSize,
          }),
          placeholder: (base) => ({
            ...base,
            color: SELECT_THEME.placeholder,
            fontSize: controlFontSize,
          }),
          singleValue: (base) => ({
            ...base,
            color: SELECT_THEME.value,
            fontSize: controlFontSize,
          }),
          dropdownIndicator: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
          }),
          clearIndicator: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
            padding: "4px 10px",
          }),
          indicatorSeparator: (base) => ({
            ...base,
            display: "block",
            width: 1,
            minWidth: 1,
            alignSelf: "stretch",
            backgroundColor: SELECT_THEME.border.default,
            marginLeft: 0,
          }),
          option: (base, state) => ({
            ...base,
            ...(state.isSelected ? { color: SELECT_THEME.optionSelectedColor } : {}),
          }),
          multiValue: (base) => ({
            ...base,
            backgroundColor: SELECT_THEME.multiValue.background,
            borderRadius: SELECT_THEME.multiValue.borderRadius,
          }),
          multiValueLabel: (base) => ({
            ...base,
            color: SELECT_THEME.value,
            fontSize: controlFontSize,
          }),
          multiValueRemove: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
            paddingLeft: 4,
            paddingRight: 4,
          }),
          menuPortal: (base) => ({ ...base, zIndex: zIndexMenu }),
        }}
        onBlur={() => {
          setFieldTouched(field.name, true);
          onBlur && onBlur();
        }}
        isClearable={isClearable}
        isMulti={isMulti}
        {...placeholders}
        formatCreateLabel={(inputValue) => `${formatMessage({ defaultMessage: 'Tạo mới' })}: "${inputValue}"`}
      />
      {withFeedbackLabel && (
        <div className={!isForUT02 ? "tw-mt-2" : ""} style={!isForUT02 ? { marginTop: SELECT_THEME.gapInputHelper } : undefined}>
          <FieldFeedbackLabel
          error={errors[field.name]}
          touched={isTouched}
          label={label}
          customFeedbackLabel={customFeedbackLabel}
          />
        </div>
      )}
    </div>
  );
}

export function ReSelectStandalone({
  value = null,
  onChange,
  options = [],
  label,
  placeholder: placeholderProp,
  isMulti = false,
  isClearable = false,
  isLoading = false,
  isDisabled = false,
  formatOptionLabel,
  isCreatable = false,
  isFilter = false,
  size = "default",
  required = false,
  hideBottom = false,
  style = {},
  className = "",
  isRequiredMaxOptions = false,
  menuPortalTarget = typeof document !== "undefined" ? document.body : undefined,
  ...rest
}) {
  const { formatMessage } = useIntl();

  const sizeConfig = SELECT_THEME.size[size] || SELECT_THEME.size.default;
  const controlHeight = sizeConfig.height;
  const controlFontSize = sizeConfig.fontSize;
  const hasValue = isMulti
    ? Array.isArray(value) && value.length > 0
    : Boolean(value);

  const placeholder = useMemo(() => {
    if (placeholderProp != null && placeholderProp !== "") return placeholderProp;
    if (label) return `${formatMessage({ defaultMessage: "Chọn" })} ${label.toLowerCase()}`;
    return undefined;
  }, [placeholderProp, label, formatMessage]);

  const Container = isCreatable ? CreatableSelect : Select;

  return (
    <div
      className={`${className || ""} tw-w-full`.trim()}
      style={hideBottom ? { marginBottom: 0, ...style } : { marginBottom: SELECT_THEME.gapVertical, ...style }}
    >
      <style>{`
        .ui-select-v__control:hover { border-color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__dropdown-indicator:hover { color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__clear-indicator:hover { color: ${SELECT_THEME.border.focus} !important; }
        .ui-select-v__multi-value__remove:hover { background-color: ${SELECT_THEME.optionHover} !important; color: ${SELECT_THEME.border.focus} !important; }
      `}</style>
      {label && (
        <label className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-2">
          {label}
          {!!required && <span className="tw-text-red-500 tw-ml-0.5">*</span>}
        </label>
      )}
      <Container
        options={options}
        components={
          isRequiredMaxOptions ? {} : { Menu, DropdownIndicator, ClearIndicator }
        }
        classNamePrefix="ui-select-v"
        theme={(theme) => ({
          ...theme,
          colors: {
            ...theme.colors,
            primary: SELECT_THEME.optionHover,
            primary25: SELECT_THEME.optionHover,
            primary50: SELECT_THEME.optionHover,
          },
        })}
        value={value ?? null}
        onChange={onChange}
        isOptionDisabled={(option) => option.disabled}
        menuPortalTarget={menuPortalTarget}
        menuPosition="absolute"
        isLoading={isLoading}
        isDisabled={isDisabled}
        formatOptionLabel={formatOptionLabel}
        placeholder={placeholder}
        isClearable={isClearable}
        isMulti={isMulti}
        formatCreateLabel={(inputValue) =>
          `${formatMessage({ defaultMessage: "Tạo mới" })}: "${inputValue}"`
        }
        styles={{
          control: (base, state) => {
            let borderColor = SELECT_THEME.border.default;
            if (state.isFocused) borderColor = SELECT_THEME.border.focus;
            else if (hasValue) borderColor = SELECT_THEME.border.filled;
            return {
              ...base,
              minHeight: controlHeight,
              ...(isMulti ? {} : { height: controlHeight }),
              border: `1px solid ${borderColor}`,
              borderRadius: SELECT_THEME.borderRadius,
              ...(isFilter ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : {}),
              boxShadow: "none",
              backgroundColor: SELECT_THEME.background,
            };
          },
          valueContainer: (base) => ({
            ...base,
            paddingLeft: SELECT_THEME.paddingControl,
            paddingRight: SELECT_THEME.paddingControl,
            paddingTop: isMulti ? 1 : base.paddingTop,
            paddingBottom: isMulti ? 1 : base.paddingBottom,
            ...(isMulti
              ? {
                  flexWrap: "wrap",
                  gap: "6px",
                }
              : {}),
          }),
          input: (base) => ({
            ...base,
            margin: 0,
            padding: 0,
            fontSize: controlFontSize,
          }),
          placeholder: (base) => ({
            ...base,
            color: SELECT_THEME.placeholder,
            fontSize: controlFontSize,
          }),
          singleValue: (base) => ({
            ...base,
            color: SELECT_THEME.value,
            fontSize: controlFontSize,
          }),
          dropdownIndicator: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
          }),
          clearIndicator: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
            padding: "4px 10px",
          }),
          indicatorSeparator: (base) => ({
            ...base,
            display: "block",
            width: 1,
            minWidth: 1,
            alignSelf: "stretch",
            backgroundColor: SELECT_THEME.border.default,
            marginLeft: 0,
          }),
          option: (base, state) => ({
            ...base,
            ...(state.isSelected ? { color: SELECT_THEME.optionSelectedColor } : {}),
          }),
          multiValue: (base) => ({
            ...base,
            backgroundColor: SELECT_THEME.multiValue.background,
            borderRadius: SELECT_THEME.multiValue.borderRadius,
          }),
          multiValueLabel: (base) => ({
            ...base,
            color: SELECT_THEME.value,
            fontSize: controlFontSize,
          }),
          multiValueRemove: (base) => ({
            ...base,
            color: SELECT_THEME.icon,
            paddingLeft: 4,
            paddingRight: 4,
          }),
          menuPortal: (base) => ({ ...base, zIndex: 104 }),
        }}
        {...rest}
      />
    </div>
  );
}
