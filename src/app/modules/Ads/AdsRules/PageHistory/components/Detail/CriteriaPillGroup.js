import React from "react";

const baseClass =
  "tw-bg-gray-100 tw-inline-flex tw-items-center tw-justify-center tw-rounded-md tw-px-2 tw-py-1 tw-text-xs";

const CriteriaPill = ({ children, className = "", ...rest }) => (
  <span className={`${baseClass} ${className}`} {...rest}>
    {children}
  </span>
);

const CriteriaPillGroup = ({
  items = [],
  expandedKey,
  criteriaExpanded = {},
  setCriteriaExpanded,
  max = 3,
}) => {
  const isExpanded = criteriaExpanded[expandedKey];

  const visibleItems = isExpanded ? items : items.slice(0, max);
  const hiddenCount = items.length - max;
  const hasOverflow = items.length > max;

  const toggle = () =>
    setCriteriaExpanded((prev) => ({
      ...prev,
      [expandedKey]: !prev[expandedKey],
    }));

  return (
    <div className="tw-flex tw-flex-wrap tw-gap-2">
      {visibleItems.map((item) => (
        <CriteriaPill key={item}>{item}</CriteriaPill>
      ))}

      {!isExpanded && hasOverflow && (
        <CriteriaPill
          className="tw-cursor-pointer"
          onClick={toggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggle();
          }}
        >
          +{hiddenCount}
        </CriteriaPill>
      )}

      {isExpanded && hasOverflow && (
        <CriteriaPill
          className="tw-cursor-pointer"
          onClick={toggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggle();
          }}
        >
          Rút gọn
        </CriteriaPill>
      )}
    </div>
  );
};

export { CriteriaPillGroup, CriteriaPill };
