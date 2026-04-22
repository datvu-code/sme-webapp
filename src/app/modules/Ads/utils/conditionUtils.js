import React from "react";
import { formatNumberToCurrency } from "../../../../utils";
import {
  ADJUSTMENT_UNIT,
  COMPARE_TYPE,
  METRIC_NAME_TYPE,
} from "../AdsRules/constants";

export const getLabelFromOptions = (options, value) => {
  const option = options.find((opt) => opt.value === value);
  if (!option) return "";

  const label = option.label;

  if (label && typeof label === "object" && label.props) {
    const defaultMessage = label.props.defaultMessage;

    if (Array.isArray(defaultMessage)) {
      return defaultMessage
        .map((item) => {
          if (item && typeof item === "object") {
            return item.value || "";
          }
          return typeof item === "string" ? item : "";
        })
        .join("");
    }

    if (typeof defaultMessage === "string") {
      return defaultMessage;
    }

    return defaultMessage || "";
  }

  return typeof label === "string" ? label : "";
};

export const buildConditionFieldName = (
  conditionsPrefix,
  conditionIndex,
  fieldName
) => {
  return `${conditionsPrefix}[${conditionIndex}].${fieldName}`;
};

export const generateFixConfirmText = (
  condition,
  options,
  includeOperationLogicPrefix = true
) => {
  if (!condition || condition.compare_type !== COMPARE_TYPE.FIX) {
    return null;
  }

  // Helper function to get label or "--" if empty
  const getLabelOrDash = (optionsList, value) => {
    const label = getLabelFromOptions(optionsList, value);
    return label || "--";
  };

  const objectLabel = getLabelOrDash(options.objectOptions, condition.object);
  const metricNameLabel = getLabelOrDash(
    options.metricNameOptions,
    condition.metric_name
  );
  const compareTimeLabel = getLabelOrDash(
    options.compareTimeOptions,
    condition.first_compare_time
  );
  const compareOperatorLabel = getLabelOrDash(
    options.compareOperatorOptions,
    condition.compare_operator
  );

  // Check if value is empty (null, undefined, or empty string)
  const isEmpty =
    condition.compare_value === null ||
    condition.compare_value === undefined ||
    condition.compare_value === "";
  
  let formattedValue = isEmpty
    ? "--"
    : formatNumberToCurrency(condition.compare_value);

  const shouldAddVND =
    condition.metric_name === METRIC_NAME_TYPE.COST ||
    condition.metric_name === METRIC_NAME_TYPE.BUDGET;
  const valueWithUnit =
    shouldAddVND && formattedValue !== "--"
      ? `${formattedValue} VNĐ`
      : formattedValue;

  return (
    <>
      {includeOperationLogicPrefix ? "Logic vận hành thực tế: " : null}
      <strong>{objectLabel}</strong> có <strong>{metricNameLabel}</strong> trong{" "}
      <strong>{compareTimeLabel}</strong> <strong>{compareOperatorLabel}</strong>{" "}
      <strong>{valueWithUnit}</strong>
      {includeOperationLogicPrefix
        ? ", điều kiện được đáp ứng để hệ thống thực hiện hành động"
        : null}
    </>
  );
};

export const generateMetricConfirmText = (
  condition,
  options,
  includeOperationLogicPrefix = true
) => {
  if (!condition) {
    return null;
  }

  // Helper function to get label or "--" if empty
  const getLabelOrDash = (optionsList, value) => {
    const label = getLabelFromOptions(optionsList, value);
    return label || "--";
  };

  const objectLabel = getLabelOrDash(options.objectOptions, condition.object);
  const metricNameLabel = getLabelOrDash(
    options.metricNameOptions,
    condition.metric_name
  );
  const compareTimeLabel = getLabelOrDash(
    options.compareTimeOptions,
    condition.first_compare_time
  );
  const compareOperatorLabel = getLabelOrDash(
    options.compareOperatorOptions,
    condition.compare_operator
  );
  const compareUnitLabel = getLabelOrDash(
    options.compareUnitOptions,
    condition.compare_unit
  );
  const compareMetricNameLabel = getLabelOrDash(
    options.metricNameOptions,
    condition.metric_compare
  );
  const compareMetricTimeLabel = getLabelOrDash(
    options.compareTimeOptions,
    condition.second_compare_time
  );

  // Check if value is empty (null, undefined, or empty string)
  const isEmpty =
    condition.compare_value === null ||
    condition.compare_value === undefined ||
    condition.compare_value === "";
  
  let formattedValue = isEmpty
    ? "--"
    : formatNumberToCurrency(condition.compare_value);

  const unitText =
    condition.compare_unit === ADJUSTMENT_UNIT.ROAS
      ? ""
      : ` ${compareUnitLabel !== "--" ? compareUnitLabel : "--"}`;

  return (
    <>
      {includeOperationLogicPrefix ? "Logic vận hành thực tế: " : null}
      <strong>{objectLabel}</strong> có <strong>{metricNameLabel}</strong> trong{" "}
      <strong>{compareTimeLabel}</strong> <strong>{compareOperatorLabel}</strong>{" "}
      <strong>
        {formattedValue}
        {unitText}
      </strong>{" "}
      so với <strong>{compareMetricNameLabel}</strong> trong{" "}
      <strong>{compareMetricTimeLabel}</strong>
      {includeOperationLogicPrefix
        ? ", điều kiện được đáp ứng để hệ thống thực hiện hành động"
        : null}
    </>
  );
};

export const roundDecimalToInteger = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numValue = parseFloat(value);
  if (isNaN(numValue)) {
    return null;
  }

  // Check if value has decimal part
  if (numValue % 1 !== 0) {
    return Math.round(numValue);
  }

  return numValue;
};
