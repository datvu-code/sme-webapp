import React from "react";

const BASE_CLASSNAME_TAG = "tw-rounded-full tw-px-4 tw-py-1 tw-text-sm";

const COLOR_CLASSNAME_MAP = {
  green: `tw-bg-green-100 tw-text-green-700`,
  red: ` tw-bg-red-100 tw-text-red-600`,
  gray: `tw-bg-gray-100 tw-text-gray-500`,
  purple: `tw-bg-purple-100 tw-text-purple-600`,
};

const RuleStatusTag = ({ color = "gray", className = "", children }) => {
  if (!children) return null;

  const mergedClassName = className
    ? `${BASE_CLASSNAME_TAG} ${COLOR_CLASSNAME_MAP[color] ||
        COLOR_CLASSNAME_MAP.gray} ${className}`
    : `${BASE_CLASSNAME_TAG} ${COLOR_CLASSNAME_MAP[color] ||
        COLOR_CLASSNAME_MAP.gray}`;
  return <span className={mergedClassName}>{children}</span>;
};

export { RuleStatusTag };
