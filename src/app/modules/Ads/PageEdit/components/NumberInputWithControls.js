import { Field, useFormikContext } from "formik";
import React from "react";
import styles from "../styles/EditCampaignPage.module.css";

const NumberInputWithControls = ({ fieldName, min = 1, max = 10 }) => {
  const { values, setFieldValue } = useFormikContext();
  const currentValue = Number(values[fieldName]) || min;

  const handleDecrease = () => {
    const newValue = Math.max(min, currentValue - 1);
    setFieldValue(fieldName, newValue);
  };

  const handleIncrease = () => {
    const newValue = Math.min(max, currentValue + 1);
    setFieldValue(fieldName, newValue);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    // Allow free input - don't clamp during typing
    if (value === "" || value === null || value === undefined) {
      setFieldValue(fieldName, "");
      return;
    }
    const numValue = parseInt(value);
    if (!isNaN(numValue)) {
      setFieldValue(fieldName, numValue);
    } else {
      setFieldValue(fieldName, value);
    }
  };

  const handleBlur = (e) => {
    const numValue = values[fieldName];
    if (
      numValue === "" ||
      numValue === null ||
      numValue === undefined ||
      isNaN(numValue)
    ) {
      setFieldValue(fieldName, min);
    } else {
      const clampedValue = Math.max(min, Math.min(max, numValue));
      setFieldValue(fieldName, clampedValue);
    }
  };

  return (
    <div className={styles.autoBudgetEditLimitControls}>
      <button
        type="button"
        className={styles.autoBudgetEditLimitButton}
        onClick={handleDecrease}
      >
        -
      </button>
      <Field name={fieldName}>
        {({ field }) => (
          <input
            {...field}
            type="number"
            min={min}
            max={max}
            style={{ background: "#fff" }}
            className={styles.autoBudgetEditLimitInput}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        )}
      </Field>
      <button
        type="button"
        style={{
          borderLeft: "1px solid #e1e1e3",
          borderRight: "none",
        }}
        className={styles.autoBudgetEditLimitButton}
        onClick={handleIncrease}
      >
        +
      </button>
    </div>
  );
};

export { NumberInputWithControls };
