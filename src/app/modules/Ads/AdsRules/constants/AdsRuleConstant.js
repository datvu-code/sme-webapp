import { FormattedMessage } from "react-intl";
import React from "react";

export const DAILY = "daily";
export const SPECIFIED_DAY = "specified_day";
export const GROUP_TYPE_AUTO_INIT = "auto_init";
export const GROUP_TYPE_AUTO_CONDITION = "auto_condition";

export const ADS_RULE_CONSTANT = {
  NAME_MAX_LENGTH: 150,
  AUTO_BUDGET_CONFIG_NAME_MAX_LENGTH: 120,
};

export const TARGET_METRIC_NAME = {
  BUDGET: "budget",
  ROAS: "roas_value",
  CAMPAIGN_STATUS: "status",
};

export const AUTO_BUDGET_CONFIG_CYCLE = [
  {
    label: <FormattedMessage defaultMessage="Hàng ngày" />,
    value: DAILY,
  },
  {
    label: <FormattedMessage defaultMessage="Ngày chỉ định" />,
    value: SPECIFIED_DAY,
  },
];

export const appliedDaysOptions = () => {
  return Array.from({ length: 31 }, (_, index) => ({
    label: `${index + 1}`,
    value: index + 1,
  }));
};

export const SEARCH_TYPE_NAME_RULE = "NAME_RULE";
export const SEARCH_TYPE_CAMPAIGN_NAME = "CAMPAIGN_NAME";
export const SEARCH_TYPE_CAMPAIGN_ID = "CAMPAIGN_ID";

export const SEARCH_TYPE_OPTIONS_RULE = [
  {
    label: <FormattedMessage defaultMessage="Tên quy tắc" />,
    value: SEARCH_TYPE_NAME_RULE,
    placeholder: "Nhập tên quy tắc",
  },
  {
    label: <FormattedMessage defaultMessage="Tên chiến dịch" />,
    value: SEARCH_TYPE_CAMPAIGN_NAME,
    placeholder: "Nhập tên chiến dịch",
  },
  {
    label: <FormattedMessage defaultMessage="ID chiến dịch" />,
    value: SEARCH_TYPE_CAMPAIGN_ID,
    placeholder: "Nhập ID chiến dịch",
  },
];

export const STATUS_ACTIVE = {
  ENABLE: "ENABLE",
  DISABLE: "DISABLE",
  PAUSE: "PAUSE",
};

export const RULES_STATUS = {
  ACTIVE: 1,
  INACTIVE: 0,
};

export const STATUS_OPTIONS = [
  {
    label: <FormattedMessage defaultMessage="Tất cả" />,
    value: "",
  },
  {
    label: <FormattedMessage defaultMessage="Đang hoạt động" />,
    value: RULES_STATUS.ACTIVE,
  },
  {
    label: <FormattedMessage defaultMessage="Không hoạt động" />,
    value: RULES_STATUS.INACTIVE,
  },
];

export const GROUP_AUTO_CONDITION_STATUS = {
  ENABLE: 1,
  DISABLE: 0,
};

export const GROUP_AUTO_INIT_STATUS = {
  ENABLE: 1,
  DISABLE: 0,
};

export const RULES_CONFIG = {
  1: {
    messageKey: 'Ngân sách và ROI tự động',
  },
  2: {
    messageKey: 'Điều chỉnh theo điều kiện',
  },
}
export const GROUP_OPERATOR_TYPE = {
  AND: "and",
  OR: "or",
};

export const GROUP_OPERATOR_OPTIONS = [
  {
    label: (
      <FormattedMessage defaultMessage="VÀ ( Tất cả điều kiện đều cần thỏa mãn )" />
    ),
    value: GROUP_OPERATOR_TYPE.AND,
  },
  {
    label: (
      <FormattedMessage defaultMessage="HOẶC ( Chỉ cần 1 điều kiện thỏa mãn )" />
    ),
    value: GROUP_OPERATOR_TYPE.OR,
  },
];

// Adjustment actions
export const ADJUSTMENT_TYPE = {
  INCREASE: "increase",
  REDUCE: "reduce",
  SET: "set",
};

export const ADJUSTMENT_UNIT = {
  PERCENT: "percent",
  VND: "vnd",
  ROAS: "roi",
};

export const adjustmentTypeOptions = () => [
  {
    label: <FormattedMessage defaultMessage="Tăng" />,
    value: ADJUSTMENT_TYPE.INCREASE,
  },
  {
    label: <FormattedMessage defaultMessage="Giảm" />,
    value: ADJUSTMENT_TYPE.REDUCE,
  },
  {
    label: <FormattedMessage defaultMessage="Đặt giá trị" />,
    value: ADJUSTMENT_TYPE.SET,
  },
];

export const BudgetUnitOptions = [
  {
    label: <FormattedMessage defaultMessage="%" />,
    value: ADJUSTMENT_UNIT.PERCENT,
  },
  {
    label: <FormattedMessage defaultMessage="VNĐ" />,
    value: ADJUSTMENT_UNIT.VND,
  },
];

export const RoasUnitOptions = [
  {
    label: <FormattedMessage defaultMessage="%" />,
    value: ADJUSTMENT_UNIT.PERCENT,
  },
  {
    label: <FormattedMessage defaultMessage="ROI" />,
    value: ADJUSTMENT_UNIT.ROAS,
  },
];

export const campaignToggleOptions = () => [
  {
    label: "Bật chiến dịch",
    value: 1,
  },
  {
    label: "Tắt chiến dịch",
    value: 0,
  },
];

export const COMPARE_TYPE = {
  FIX: "fix",
  METRIC: "metric",
};

export const compareTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="So với giá trị cố định" />,
    value: COMPARE_TYPE.FIX,
  },
  {
    label: <FormattedMessage defaultMessage="So với chỉ số khác" />,
    value: COMPARE_TYPE.METRIC,
  },
];

export const OBJECT_TYPE = {
  CAMPAIGN: "campaign",
};

export const objectTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="Chiến dịch" />,
    value: OBJECT_TYPE.CAMPAIGN,
  },
];

export const METRIC_NAME_TYPE = {
  COST: "cost",
  ROAS: "roas_value",
  ROI: "roi",
  BUDGET: "budget",
};

export const metricNameTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="Chi phí" />,
    value: METRIC_NAME_TYPE.COST,
  },
  {
    label: <FormattedMessage defaultMessage="ROI mục tiêu" />,
    value: METRIC_NAME_TYPE.ROAS,
  },
  {
    label: <FormattedMessage defaultMessage="ROI thực tế" />,
    value: METRIC_NAME_TYPE.ROI,
  },
  {
    label: <FormattedMessage defaultMessage="Ngân sách hằng ngày" />,
    value: METRIC_NAME_TYPE.BUDGET,
  },
];

export const COMPARE_TIME_TYPE = {
  CURRENT_DAY: "current_day",
};

export const compareTimeTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="Ngày hiện tại" />,
    value: COMPARE_TIME_TYPE.CURRENT_DAY,
  },
];

export const COMPARE_OPERATOR_TYPE = {
  GREATER_THAN: "greater_than",
  LESS_THAN: "less_than",
  EQUAL: "equal",
  NOT_EQUAL: "not_equal",
  GREATER_THAN_OR_EQUAL: "greater_than_or_equal",
  LESS_THAN_OR_EQUAL: "less_than_or_equal",
};

export const compareOperatorTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="≥" />,
    value: COMPARE_OPERATOR_TYPE.GREATER_THAN_OR_EQUAL,
  },
  {
    label: <FormattedMessage defaultMessage="≤" />,
    value: COMPARE_OPERATOR_TYPE.LESS_THAN_OR_EQUAL,
  },
  {
    label: <FormattedMessage defaultMessage=">" />,
    value: COMPARE_OPERATOR_TYPE.GREATER_THAN,
  },
  {
    label: <FormattedMessage defaultMessage="<" />,
    value: COMPARE_OPERATOR_TYPE.LESS_THAN,
  },
  {
    label: <FormattedMessage defaultMessage="=" />,
    value: COMPARE_OPERATOR_TYPE.EQUAL,
  },
  {
    label: <FormattedMessage defaultMessage="≠" />,
    value: COMPARE_OPERATOR_TYPE.NOT_EQUAL,
  },
];

export const COMPARE_UNIT_TYPE = {
  VND: "vnd",
  PERCENT: "percent",
  MULTIPLE: "multiple",
  ROAS: "roi",
};

export const compareUnitTypeOptions = [
  {
    label: <FormattedMessage defaultMessage="VNĐ" />,
    value: COMPARE_UNIT_TYPE.VND,
  },
  {
    label: <FormattedMessage defaultMessage="%" />,
    value: COMPARE_UNIT_TYPE.PERCENT,
  },
  {
    label: <FormattedMessage defaultMessage="Lần" />,
    value: COMPARE_UNIT_TYPE.MULTIPLE,
  },
  {
    label: <FormattedMessage defaultMessage="ROI" />,
    value: COMPARE_UNIT_TYPE.ROAS,
  },
];

export const STATUS_VALUE = {
  ENABLE: 1,
  DISABLE: 0,
};

export const CAMPAIGN_STATUS = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
};

export const CAMPAIGN_STATUS_MAP = [
  {
    label: <FormattedMessage defaultMessage="Đang hoạt động" />,
    value: CAMPAIGN_STATUS.ENABLE,
    color: '#ff5629',
    colorText: '#fff',
  },
  {
    label: <FormattedMessage defaultMessage="Không hoạt động" />,
    value: CAMPAIGN_STATUS.DISABLE,
    color: '#f0f0f0',
    colorText: '#343434 ',
  }
]

export const CAMPAIGN_TYPE_PRODUCT_GMV_MAX = 'PRODUCT';
export const CAMPAIGN_TYPE_LIVE_GMV_MAX = 'LIVE';

export const CAMPAIGN_TYPE = [
  {
    label: <FormattedMessage defaultMessage="Product GMV Max" />,
    value: CAMPAIGN_TYPE_PRODUCT_GMV_MAX,
  },
  {
    label: <FormattedMessage defaultMessage="Live GMV Max" />,
    value: CAMPAIGN_TYPE_LIVE_GMV_MAX,
  }
]

export const SEARCH_TYPE_NAME_CAMPAIGN = "name";
export const SEARCH_TYPE_REF_ID = "ref_id";

export const SEARCH_TYPE_OPTIONS_CAMPAIGN = [
  {
    label: <FormattedMessage defaultMessage="Tên chiến dịch" />,
    value: SEARCH_TYPE_NAME_CAMPAIGN,
    placeholder: "Nhập tên chiến dịch",
  },
  {
    label: <FormattedMessage defaultMessage="ID chiến dịch" />,
    value: SEARCH_TYPE_REF_ID,
    placeholder: "Nhập ID chiến dịch",
  },
]