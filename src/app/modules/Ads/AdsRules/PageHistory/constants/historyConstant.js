import { FormattedMessage } from "react-intl";
import React from "react";
import { METRIC_NAME_TYPE } from "../../constants";

export const DAILY = "daily";
export const SPECIFIED_DAY = "specified_day";
export const SYNC_CAMPAIGN_ERROR = "sync_campaign_error";
export const ACTION_STATUS = "status";

export const ACTION_STATUS_TYPE = {
  ENABLE: "ENABLE",
  DISABLE: "DISABLE",
};

export const ACTION_STATUS_OPTIONS = {
  [ACTION_STATUS_TYPE.ENABLE]: {
    label: <FormattedMessage defaultMessage="Bật" />,
  },
  [ACTION_STATUS_TYPE.DISABLE]: {
    label: <FormattedMessage defaultMessage="Tắt" />,
  },
};


export const HISTORY_FILTER_PARAMS = {
  name: "q",
  status: "status",
  created_at: "createdDate",
  advertiser: "advertiser",
  channel: "connector_channel_codes",
};

/** URL query value when user cleared all statuses (overrides default 3 in useQueryParams merge). */
export const HISTORY_STATUS_PARAM_EMPTY = "__empty__";

export const APPLY_STATUS_TYPE = {
  CONDITION_PASS: "condition_pass",
  CONDITION_FAIL: "condition_fail",
  SKIP: "skip",
  OFF: "disable_rule",
  NOT_CHECK: "not_check",
};

export const STATUS_OPTIONS = [
  {
    label: <FormattedMessage defaultMessage="Đã thực thi" />,
    value: APPLY_STATUS_TYPE.CONDITION_PASS,
  },
  {
    label: <FormattedMessage defaultMessage="Không thoả mãn" />,
    value: APPLY_STATUS_TYPE.CONDITION_FAIL,
  },
  {
    label: <FormattedMessage defaultMessage="Bị bỏ qua" />,
    value: APPLY_STATUS_TYPE.SKIP,
  },
  {
    label: <FormattedMessage defaultMessage="Tắt quy tắc" />,
    value: APPLY_STATUS_TYPE.OFF,
  },
];

export const TAG_OPTION_CONFIG = {
  [APPLY_STATUS_TYPE.CONDITION_PASS]: {
    label: <FormattedMessage defaultMessage="Đã thực thi" />,
    color: "green",
    activeBorder: "tw-border-green-700",
    hoverBorder: "hover:tw-border-green-700",
  },
  [APPLY_STATUS_TYPE.CONDITION_FAIL]: {
    label: <FormattedMessage defaultMessage="Không thoả mãn" />,
    color: "red",
    activeBorder: "tw-border-red-600",
    hoverBorder: "hover:tw-border-red-600",
  },
  [APPLY_STATUS_TYPE.SKIP]: {
    label: <FormattedMessage defaultMessage="Bị bỏ qua" />,
    color: "gray",
    // By default, `SKIP` condition rows are not selectable in history drawer.
    disabled: true,
  },
  [APPLY_STATUS_TYPE.OFF]: {
    label: <FormattedMessage defaultMessage="Tắt quy tắc" />,
    color: "red",
  },
  [APPLY_STATUS_TYPE.NOT_CHECK]: {
    label: <FormattedMessage defaultMessage="Không kiểm tra tiếp" />,
    color: "gray",
    disabled: true,
  },
};

export const CONFIG_COND_TIME_TYPE = {
  [DAILY]: {
    label: <FormattedMessage defaultMessage="Hàng ngày" />,
    value: DAILY,
  },
  [SPECIFIED_DAY]: {
    label: <FormattedMessage defaultMessage="Ngày chỉ định" />,
    value: SPECIFIED_DAY,
  },
};

export const getStatusConfig = (status) => {
  return (
    TAG_OPTION_CONFIG?.[status] || TAG_OPTION_CONFIG?.[APPLY_STATUS_TYPE.SKIP]
  );
};

export const METRIC_LABEL_CONFIG = {
  [METRIC_NAME_TYPE.BUDGET]: {
    label: <FormattedMessage defaultMessage="Ngân sách" />,
  },
  [METRIC_NAME_TYPE.ROAS]: {
    label: <FormattedMessage defaultMessage="ROI mục tiêu" />,
  },
  [ACTION_STATUS]: {
    label: <FormattedMessage defaultMessage="Trạng thái" />,
  },
};
