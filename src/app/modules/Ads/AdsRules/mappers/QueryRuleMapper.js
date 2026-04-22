import { get } from "lodash";
import {
  ADS_RULE_SCRIPT,
  AUTO_CONFIG_GROUP,
  AUTO_CONFIG_ACTION,
  AUTO_CONFIG_CONDITION,
} from "../components";
import {
  GROUP_TYPE_AUTO_INIT,
  GROUP_TYPE_AUTO_CONDITION,
} from "../constants/AdsRuleConstant";

const DEFAULT_CHANNEL = "tiktok";
export const numberToBoolean = (value) =>
  value === 1 || value === "1" || value === true;

const mapTimeRangeFromApi = (timeRange) => {
  if (!timeRange || !timeRange.start_time || !timeRange.end_time) {
    return {
      start_time: null,
      end_time: null,
    };
  }
  return {
    start_time: timeRange.start_time,
    end_time: timeRange.end_time,
  };
};

const mapInitItemsFromApi = (initItems) => {
  if (!Array.isArray(initItems)) return [];
  return initItems
    .filter((item) => item)
    .map((item) => {
      return {
        id: get(item, "id") || null,
        [AUTO_CONFIG_GROUP.cond_time]: get(item, "cond_time") || "",
        [AUTO_CONFIG_GROUP.budget]:
          get(item, "budget") != null ? String(get(item, "budget")) : "",
        [AUTO_CONFIG_GROUP.roas]:
          get(item, "roas_value") != null
            ? String(get(item, "roas_value"))
            : "",
      };
    });
};

const mapActionsFromApi = (actions) => {
  if (!Array.isArray(actions)) return [];
  return actions
    .filter((action) => action && action.target_metric_name)
    .map((action) => {
      return {
        id: get(action, "id") || null,
        [AUTO_CONFIG_ACTION.target_metric_name]:
          get(action, "target_metric_name") || null,
        [AUTO_CONFIG_ACTION.adjustment_type]:
          get(action, "adjustment_type") || null,
        [AUTO_CONFIG_ACTION.adjustment_unit]:
          get(action, "adjustment_unit") || null,
        [AUTO_CONFIG_ACTION.adjustment_value]:
          get(action, "adjustment_value") != null
            ? get(action, "adjustment_value")
            : null,
        [AUTO_CONFIG_ACTION.adjustment_min_value]:
          get(action, "adjustment_min_value") != null
            ? String(get(action, "adjustment_min_value"))
            : null,
        [AUTO_CONFIG_ACTION.adjustment_max_value]:
          get(action, "adjustment_max_value") != null
            ? String(get(action, "adjustment_max_value"))
            : null,
        [AUTO_CONFIG_ACTION.auto_config_group_id]:
          get(action, "auto_config_group_id") || null,
        [AUTO_CONFIG_ACTION.auto_config_rule_id]:
          get(action, "auto_config_rule_id") || null,
      };
    });
};

const mapConditionsFromApi = (conditions) => {
  if (!Array.isArray(conditions)) return [];
  return conditions
    .filter((condition) => condition)
    .map((condition) => {
      return {
        id: get(condition, "id") || null,
        [AUTO_CONFIG_CONDITION.compare_type]:
          get(condition, "compare_type") || null,
        [AUTO_CONFIG_CONDITION.object]: get(condition, "object") || null,
        [AUTO_CONFIG_CONDITION.metric_name]:
          get(condition, "metric_name") || null,
        [AUTO_CONFIG_CONDITION.metric_compare]:
          get(condition, "metric_compare") || null,
        [AUTO_CONFIG_CONDITION.compare_value]:
          get(condition, "compare_value") != null
            ? String(get(condition, "compare_value"))
            : null,
        [AUTO_CONFIG_CONDITION.compare_unit]:
          get(condition, "compare_unit") || null,
        [AUTO_CONFIG_CONDITION.compare_operator]:
          get(condition, "compare_operator") || null,
        [AUTO_CONFIG_CONDITION.first_compare_time]:
          get(condition, "first_compare_time") || null,
        [AUTO_CONFIG_CONDITION.second_compare_time]:
          get(condition, "second_compare_time") || null,
        [AUTO_CONFIG_CONDITION.auto_config_group_id]:
          get(condition, "auto_config_group_id") || null,
        [AUTO_CONFIG_CONDITION.auto_config_rule_id]:
          get(condition, "auto_config_rule_id") || null,
      };
    });
};

// Helper function to map auto budget config groups from API to form
const mapAutoBudgetConfigGroupsFromApi = (autoBudgetConfigItems) => {
  if (!Array.isArray(autoBudgetConfigItems)) return [];
  return autoBudgetConfigItems.map((item) => {
    const ignoreHours = (Array.isArray(get(item, "ignore_hours"))
      ? get(item, "ignore_hours")
      : []
    ).map(mapTimeRangeFromApi);
    const condApplyHours = (Array.isArray(get(item, "cond_apply_hours"))
      ? get(item, "cond_apply_hours")
      : []
    ).map(mapTimeRangeFromApi);

    const mapped = {
      id: get(item, "id") || `${Date.now()}-${Math.random()}`,
      [AUTO_CONFIG_GROUP.name]: get(item, "name") || "",
      [AUTO_CONFIG_GROUP.priority]: get(item, "priority") || 1,
      [AUTO_CONFIG_GROUP.cond_time_type]: get(item, "cond_time_type") || null,
      [AUTO_CONFIG_ACTION.group_type]:
        get(item, "group_type") || GROUP_TYPE_AUTO_INIT,
      [ADS_RULE_SCRIPT.budget_schedule_items]: mapInitItemsFromApi(
        get(item, "initItems", [])
      ),
      [AUTO_CONFIG_GROUP.ignore_months]: get(item, "ignore_months") || [],
      [AUTO_CONFIG_GROUP.ignore_weekdays]: get(item, "ignore_weekdays") || [],
      [AUTO_CONFIG_GROUP.ignore_days]: get(item, "ignore_days") || [],
      [AUTO_CONFIG_GROUP.ignore_hours]:
        ignoreHours.length > 0 ? ignoreHours : [],
      [AUTO_CONFIG_GROUP.applied_days]: get(item, "cond_apply_days") || [],
      [AUTO_CONFIG_GROUP.applied_times]:
        condApplyHours.length > 0 ? condApplyHours : [],
      [AUTO_CONFIG_GROUP.daily_limit]: get(item, "daily_limit") || null,
      [AUTO_CONFIG_GROUP.time_interval_execute]:
        get(item, "time_interval_execute") || null,
      [AUTO_CONFIG_GROUP.cond_time]: get(item, "cond_time") || null,
    };
    return mapped;
  });
};

// Helper function to map conditional config groups from API to form
const mapConditionalConfigGroupsFromApi = (conditionalConfigItems) => {
  if (!Array.isArray(conditionalConfigItems)) return [];
  return conditionalConfigItems.map((item) => {
    const ignoreHours = (Array.isArray(get(item, "ignore_hours"))
      ? get(item, "ignore_hours")
      : []
    ).map(mapTimeRangeFromApi);
    const condApplyHours = (Array.isArray(get(item, "cond_apply_hours"))
      ? get(item, "cond_apply_hours")
      : []
    ).map(mapTimeRangeFromApi);

    const mapped = {
      id: get(item, "id") || `${Date.now()}-${Math.random()}`,
      [AUTO_CONFIG_GROUP.name]: get(item, "name") || "",
      [AUTO_CONFIG_GROUP.priority]: get(item, "priority") || 1,
      [AUTO_CONFIG_GROUP.cond_time_type]: get(item, "cond_time_type") || null,
      [AUTO_CONFIG_GROUP.group_operator]: get(item, "group_operator") || null,
      [AUTO_CONFIG_ACTION.group_type]:
        get(item, "group_type") || GROUP_TYPE_AUTO_CONDITION,
      [AUTO_CONFIG_CONDITION.conditions]: mapConditionsFromApi(
        get(item, "conditions", [])
      ),
      [AUTO_CONFIG_ACTION.actions]: mapActionsFromApi(get(item, "actions", [])),
      [AUTO_CONFIG_GROUP.ignore_months]: get(item, "ignore_months") || [],
      [AUTO_CONFIG_GROUP.ignore_weekdays]: get(item, "ignore_weekdays") || [],
      [AUTO_CONFIG_GROUP.ignore_days]: get(item, "ignore_days") || [],
      [AUTO_CONFIG_GROUP.ignore_hours]:
        ignoreHours.length > 0 ? ignoreHours : [],
      [AUTO_CONFIG_GROUP.applied_days]: get(item, "cond_apply_days") || [],
      [AUTO_CONFIG_GROUP.applied_times]:
        condApplyHours.length > 0 ? condApplyHours : [],
      [AUTO_CONFIG_GROUP.daily_limit]: get(item, "daily_limit") || null,
      [AUTO_CONFIG_GROUP.time_interval_execute]:
        get(item, "time_interval_execute") || null,
      [AUTO_CONFIG_GROUP.cond_time]: get(item, "cond_time") || null,
    };
    return mapped;
  });
};

export const QueryRuleMapper = {
  mapFromModel: (apiData) => {
    if (!apiData) return {};

    const adjustmentAutoInits = get(apiData, "adjustment_auto_inits", []);
    const adjustmentAutoConditions = get(
      apiData,
      "adjustment_auto_conditions",
      []
    );
    const groupAutoInitStatus = get(apiData, "group_auto_init_status", 0);
    const groupAutoConditionStatus = get(
      apiData,
      "group_auto_condition_status",
      0
    );

    const mappedAutoInits =
      groupAutoInitStatus && adjustmentAutoInits
        ? mapAutoBudgetConfigGroupsFromApi(adjustmentAutoInits)
        : [];
    const mappedAutoConditions =
      groupAutoConditionStatus && adjustmentAutoConditions
        ? mapConditionalConfigGroupsFromApi(adjustmentAutoConditions)
        : [];

    const result = {
      [ADS_RULE_SCRIPT.name]: get(apiData, "name") || "",
      [ADS_RULE_SCRIPT.status]: get(apiData, "status", 0),
      [ADS_RULE_SCRIPT.channel]:
        get(apiData, "connector_channel_code") || DEFAULT_CHANNEL,
      [ADS_RULE_SCRIPT.advertiser]: get(apiData, "advertiser_id", null),
      [ADS_RULE_SCRIPT.campaign]: get(apiData, "campaign_id", null),
      [ADS_RULE_SCRIPT.auto_budget_config]: groupAutoInitStatus,
      [ADS_RULE_SCRIPT.auto_budget_config_items]: mappedAutoInits,
      [ADS_RULE_SCRIPT.conditional_adjustment_config]: groupAutoConditionStatus,
      [ADS_RULE_SCRIPT.conditional_config_items]: mappedAutoConditions,
      _campaignObject: get(apiData, "campaign", null),
    };

    return result;
  },
};
