import _ from "lodash";
import { ADS_RULE_SCRIPT } from "../components";
import {
  DAILY,
  GROUP_OPERATOR_TYPE,
  COMPARE_TYPE,
  COMPARE_TIME_TYPE,
  OBJECT_TYPE,
  GROUP_TYPE_AUTO_INIT,
  GROUP_TYPE_AUTO_CONDITION,
  TARGET_METRIC_NAME,
} from "./AdsRuleConstant";
import {
  AUTO_CONFIG_GROUP,
  AUTO_CONFIG_CONDITION,
  AUTO_CONFIG_ACTION,
} from "../components/AdsRuleScript";

export const initValuesBudgetScheduleItem = {
  [AUTO_CONFIG_GROUP.cond_time]: "00:00",
  [AUTO_CONFIG_GROUP.budget]: "",
  [AUTO_CONFIG_GROUP.roas]: "",
};

export const initConditionItem = {
  id: `${Date.now()}-${Math.random()}`,
  [AUTO_CONFIG_CONDITION.compare_type]: COMPARE_TYPE.FIX,
  [AUTO_CONFIG_CONDITION.object]: OBJECT_TYPE.CAMPAIGN,
  [AUTO_CONFIG_CONDITION.metric_name]: null,
  [AUTO_CONFIG_CONDITION.compare_operator]: null,
  [AUTO_CONFIG_CONDITION.first_compare_time]: COMPARE_TIME_TYPE.CURRENT_DAY,
  [AUTO_CONFIG_CONDITION.second_compare_time]: COMPARE_TIME_TYPE.CURRENT_DAY,
};

export const initValuesConditionalConfigItem = {
  id: `${Date.now()}-${Math.random()}`,
  [AUTO_CONFIG_GROUP.name]: "Bộ điều kiện & hành động 1",
  [AUTO_CONFIG_GROUP.priority]: 1,
  [AUTO_CONFIG_GROUP.cond_time_type]: DAILY,
  [AUTO_CONFIG_GROUP.group_operator]: GROUP_OPERATOR_TYPE.AND,
  [AUTO_CONFIG_ACTION.group_type]: GROUP_TYPE_AUTO_CONDITION,
  [AUTO_CONFIG_CONDITION.conditions]: [initConditionItem],
  [AUTO_CONFIG_GROUP.ignore_hours]: [
    {
      start_time: null,
      end_time: null,
    },
  ],
  [AUTO_CONFIG_GROUP.applied_times]: [
    {
      start_time: null,
      end_time: null,
    },
  ],
  [AUTO_CONFIG_ACTION.actions]: [
    {
      [AUTO_CONFIG_ACTION.target_metric_name]: TARGET_METRIC_NAME.BUDGET,
    },
  ],
};

export const initValuesAutoBudgetConfigItem = {
  id: `${Date.now()}-${Math.random()}`,
  [AUTO_CONFIG_GROUP.name]: "Bộ điều kiện & hành động 1",
  [AUTO_CONFIG_GROUP.priority]: 1,
  [AUTO_CONFIG_GROUP.cond_time_type]: DAILY,
  [AUTO_CONFIG_ACTION.group_type]: GROUP_TYPE_AUTO_INIT,
  // [AUTO_CONFIG_GROUP.ignore_hours]: [
  //   {
  //     start_time: null,
  //     end_time: null,
  //   },
  // ],
  // [AUTO_CONFIG_GROUP.applied_times]: [
  //   {
  //     start_time: null,
  //     end_time: null,
  //   },
  // ],
  [ADS_RULE_SCRIPT.budget_schedule_items]: [initValuesBudgetScheduleItem],
};

export const initialValuesCreateAdsRule = (channelOptions) => {
  // const channelOption =
  //   channelOptions?.find((c) => c?.value === "tiktok") || null;
  return {
    [ADS_RULE_SCRIPT.status]: 0,
    [ADS_RULE_SCRIPT.channel]: "tiktok",
    [ADS_RULE_SCRIPT.auto_budget_config]: 0,
    [ADS_RULE_SCRIPT.auto_budget_config_items]: [
      initValuesAutoBudgetConfigItem,
    ],
    [ADS_RULE_SCRIPT.conditional_adjustment_config]: 0,
    [ADS_RULE_SCRIPT.conditional_config_items]: [
      initValuesConditionalConfigItem,
    ],
  };
};

export const clearMetricCompareValue = () => {
  return {
    [AUTO_CONFIG_CONDITION.metric_name]: null,
    [AUTO_CONFIG_CONDITION.compare_operator]: null,
    [AUTO_CONFIG_CONDITION.compare_unit]: null,
    [AUTO_CONFIG_CONDITION.compare_value]: null,
    [AUTO_CONFIG_CONDITION.metric_compare]: null,
  };
};

export const clearFixCompareValue = () => {
  return {
    [AUTO_CONFIG_CONDITION.compare_value]: null,
    [AUTO_CONFIG_CONDITION.compare_operator]: null,
    [AUTO_CONFIG_CONDITION.metric_name]: null,
  };
};

export const getInitValuesForCopy = (ruleData) => {
  if (!ruleData) {
    return {};
  }

  const autoBudgetItems = _.get(
    ruleData,
    ADS_RULE_SCRIPT.auto_budget_config_items,
    []
  );
  const conditionalItems = _.get(
    ruleData,
    ADS_RULE_SCRIPT.conditional_config_items,
    []
  );

  const nameBudgetItems = ADS_RULE_SCRIPT.auto_budget_config_items;
  const nameConditionItems = ADS_RULE_SCRIPT.conditional_config_items;

  return {
    ...ruleData,
    [ADS_RULE_SCRIPT.status]: 0,
    [ADS_RULE_SCRIPT.name]: "",
    [ADS_RULE_SCRIPT.channel]: "tiktok",
    [ADS_RULE_SCRIPT.advertiser]: "",
    [ADS_RULE_SCRIPT.campaign]: "",
    _campaignObject: null,
    [nameBudgetItems]: _.isEmpty(autoBudgetItems)
      ? [initValuesAutoBudgetConfigItem]
      : autoBudgetItems,
    [nameConditionItems]: _.isEmpty(conditionalItems)
      ? [initValuesConditionalConfigItem]
      : conditionalItems,
  };
};
