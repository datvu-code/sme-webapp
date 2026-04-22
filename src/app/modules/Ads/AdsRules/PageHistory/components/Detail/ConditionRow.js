import React from "react";
import clsx from "clsx";
import { RuleStatusTag } from "../RuleStatusTag";
import { TAG_OPTION_CONFIG } from "../../constants";

const DEFAULT_STATUS = {
  label: "Bị bỏ qua",
  color: "gray",
};

const ConditionRow = ({
  row,
  isSelected,
  onRowClick,
  disabledOverride,
}) => {
  if (!row) return null;

  const statusConfig = TAG_OPTION_CONFIG?.[row?.status] || DEFAULT_STATUS;

  const {
    activeBorder,
    hoverBorder,
    color: tagColor,
    label,
    disabled: statusDisabled,
  } = statusConfig;

  const isDisabled = disabledOverride ?? statusDisabled;

  const handleClick = () => {
    if (isDisabled) return;
    onRowClick(row);
  };

  return (
    <div
      onClick={handleClick}
      className={clsx(
        "tw-flex tw-items-center tw-justify-between tw-gap-4 tw-px-4 tw-py-3 tw-rounded-xl tw-border tw-transition-all tw-duration-200 tw-bg-gray-50",
        isSelected
          ? activeBorder || "tw-border-gray-200"
          : "tw-border-gray-200",
        !isDisabled && hoverBorder,
        isDisabled
          ? "tw-cursor-not-allowed tw-opacity-60"
          : "tw-cursor-pointer",
      )}
    >
      <div className="tw-min-w-0">
        <span className="tw-text-base tw-font-semibold tw-truncate">
          Bộ #{row?.priority ?? "--"} - {row?.label || "--"}
        </span>
      </div>

      <RuleStatusTag color={tagColor || "gray"}>{label}</RuleStatusTag>
    </div>
  );
};

export { ConditionRow };
