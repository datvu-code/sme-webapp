import React from "react";
import PropTypes from "prop-types";
import styles from "../styles/MultiSelectChips.module.css";
import clsx from "clsx";

const MultiSelectChips = ({
  field,
  form,
  options = [],
  label,
  className = "",
}) => {
  const { name, value = [] } = field;
  const { setFieldValue } = form;

  const handleToggle = (optionValue) => {
    const currentValues = Array.isArray(value) ? [...value] : [];
    const index = currentValues.indexOf(optionValue);

    if (index > -1) {
      currentValues.splice(index, 1);
    } else {
      currentValues.push(optionValue);
    }

    setFieldValue(name, currentValues);
  };

  const isSelected = (optionValue) =>
    Array.isArray(value) && value.includes(optionValue);

  return (
    <div className={clsx(styles.container, className)}>
      {label && <label className="col-form-label">{label}</label>}

      <div className={styles.chipsContainer}>
        {options.map((option) => {
          const selected = isSelected(option.value);

          return (
            <button
              key={option.value}
              type="button"
              className={`${styles.chip} ${selected ? styles.chipActive : ""}`}
              onClick={() => handleToggle(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

MultiSelectChips.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
    })
  ),
  value: PropTypes.array,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string,
  className: PropTypes.string,
};

export default MultiSelectChips;
