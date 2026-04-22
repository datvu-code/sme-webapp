import { get, pickBy, isNull, isUndefined, isNil, toNumber } from "lodash";
import {
  ADS_RULE_SCRIPT,
  AUTO_CONFIG_GROUP,
  AUTO_CONFIG_ACTION,
  AUTO_CONFIG_CONDITION,
} from "../components";
import {
  GROUP_TYPE_AUTO_INIT,
  GROUP_TYPE_AUTO_CONDITION,
  SPECIFIED_DAY,
  DAILY,
  COMPARE_TYPE,
} from "../constants/AdsRuleConstant";
import { booleanToNumber } from "./MutationRuleMapper";

const DEFAULT_CHANNEL = "tiktok";

const removeNullValues = (obj) => {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) {
    return obj
      .map(removeNullValues)
      .filter((item) => !isNull(item) && !isUndefined(item));
  }
  if (typeof obj === "object") {
    const cleaned = pickBy(
      obj,
      (value) => !isNull(value) && !isUndefined(value)
    );
    return Object.keys(cleaned).reduce((acc, key) => {
      acc[key] = removeNullValues(cleaned[key]);
      return acc;
    }, {});
  }
  return obj;
};

const mapTimeRange = (timeRange) => {
  if (!timeRange || !timeRange.start_time || !timeRange.end_time) {
    return null;
  }
  return {
    start_time: timeRange.start_time,
    end_time: timeRange.end_time,
  };
};

const mapInitItemsForUpdate = (initItems) => {
  if (!Array.isArray(initItems)) return [];
  return initItems
    .filter((item) => item) 
    .map((item) => {
      const mapped = {
        cond_time: get(item, AUTO_CONFIG_GROUP.cond_time) || null,
        budget: get(item, AUTO_CONFIG_GROUP.budget)
          ? parseFloat(get(item, AUTO_CONFIG_GROUP.budget))
          : null,
        roas_value: get(item, AUTO_CONFIG_GROUP.roas)
          ? parseFloat(get(item, AUTO_CONFIG_GROUP.roas))
          : null,
      };
      const itemId = get(item, "id");
      if (itemId) {
        mapped.id = itemId;
      }
      return removeNullValues(mapped);
    })
    .filter((item) => item.cond_time !== null && item.cond_time !== undefined);
};

const mapActionsForUpdate = (actions) => {
  if (!Array.isArray(actions)) return [];
  return actions
    .filter((action) => action && action[AUTO_CONFIG_ACTION.target_metric_name])
    .map((action) => {
      const mapped = {
        target_metric_name: get(action, AUTO_CONFIG_ACTION.target_metric_name),
        adjustment_type:
          get(action, AUTO_CONFIG_ACTION.adjustment_type) || null,
        adjustment_unit:
          get(action, AUTO_CONFIG_ACTION.adjustment_unit) || null,
        adjustment_value: get(action, AUTO_CONFIG_ACTION.adjustment_value) !== null && get(action, AUTO_CONFIG_ACTION.adjustment_value) !== undefined
          ? parseFloat(get(action, AUTO_CONFIG_ACTION.adjustment_value))
          : null,
        adjustment_min_value: get(
          action,
          AUTO_CONFIG_ACTION.adjustment_min_value
        )
          ? parseFloat(get(action, AUTO_CONFIG_ACTION.adjustment_min_value))
          : null,
        adjustment_max_value: get(
          action,
          AUTO_CONFIG_ACTION.adjustment_max_value
        )
          ? parseFloat(get(action, AUTO_CONFIG_ACTION.adjustment_max_value))
          : null,
        auto_config_group_id:
          get(action, AUTO_CONFIG_ACTION.auto_config_group_id) || null,
        auto_config_rule_id:
          get(action, AUTO_CONFIG_ACTION.auto_config_rule_id) || null,
      };
      const actionId = get(action, "id");
      if (!isNil(actionId) && !Number.isNaN(toNumber(actionId))) {
        mapped.id = toNumber(actionId);
      }
      return removeNullValues(mapped);
    });
};

const mapConditionsForUpdate = (conditions) => {
  if (!Array.isArray(conditions)) return [];
  return conditions
    .filter((condition) => condition)
    .map((condition) => {
      const compareType =
        get(condition, AUTO_CONFIG_CONDITION.compare_type) || null;

      // Base condition fields that always apply
      const mapped = {
        compare_type: compareType,
        object: get(condition, AUTO_CONFIG_CONDITION.object) || null,
        metric_name: get(condition, AUTO_CONFIG_CONDITION.metric_name) || null,
        compare_operator:
          get(condition, AUTO_CONFIG_CONDITION.compare_operator) || null,
        first_compare_time:
          get(condition, AUTO_CONFIG_CONDITION.first_compare_time) || null,
        compare_value: get(condition, AUTO_CONFIG_CONDITION.compare_value)
          ? parseFloat(get(condition, AUTO_CONFIG_CONDITION.compare_value))
          : null,
        auto_config_group_id:
          get(condition, AUTO_CONFIG_CONDITION.auto_config_group_id) || null,
        auto_config_rule_id:
          get(condition, AUTO_CONFIG_CONDITION.auto_config_rule_id) || null,
      };

      // Only map METRIC specific fields when compare_type is METRIC
      if (compareType === COMPARE_TYPE.METRIC) {
        mapped.metric_compare =
          get(condition, AUTO_CONFIG_CONDITION.metric_compare) || null;
        mapped.compare_unit =
          get(condition, AUTO_CONFIG_CONDITION.compare_unit) || null;
        mapped.second_compare_time =
          get(condition, AUTO_CONFIG_CONDITION.second_compare_time) || null;
      }

      const conditionId = get(condition, "id");
      if (!isNil(conditionId) && !Number.isNaN(toNumber(conditionId))) {
        mapped.id = toNumber(conditionId);
      }
      return removeNullValues(mapped);
    });
};

const mapAutoBudgetConfigGroupsForUpdate = (autoBudgetConfigItems) => {
  if (!Array.isArray(autoBudgetConfigItems)) return [];
  return autoBudgetConfigItems.map((item) => {
    const condTimeType = get(item, AUTO_CONFIG_GROUP.cond_time_type);

    const ignoreHours =
      condTimeType === DAILY
        ? get(item, AUTO_CONFIG_GROUP.ignore_hours, [])
            .map(mapTimeRange)
            .filter((hr) => hr !== null)
        : [];

    const condApplyHours =
      condTimeType === SPECIFIED_DAY
        ? get(item, AUTO_CONFIG_GROUP.applied_times, [])
            .map(mapTimeRange)
            .filter((hr) => hr !== null)
        : [];

    const mapped = {
      name: get(item, AUTO_CONFIG_GROUP.name) || "",
      priority: get(item, AUTO_CONFIG_GROUP.priority) || 1,
      cond_time_type: condTimeType || null,
      group_type:
        get(item, AUTO_CONFIG_ACTION.group_type, GROUP_TYPE_AUTO_INIT) || null,
      init_items: mapInitItemsForUpdate(
        get(item, ADS_RULE_SCRIPT.budget_schedule_items, [])
      ),
      daily_limit: get(item, AUTO_CONFIG_GROUP.daily_limit, null),
      time_interval_execute: get(
        item,
        AUTO_CONFIG_GROUP.time_interval_execute,
        null
      ),
    };

    if (condTimeType === SPECIFIED_DAY) {
      mapped.cond_apply_days = get(item, AUTO_CONFIG_GROUP.applied_days) || [];
      mapped.cond_apply_hours =
        condApplyHours.length > 0 ? condApplyHours : null;
      mapped.cond_time = get(item, AUTO_CONFIG_GROUP.cond_time, null);
    } else if (condTimeType === DAILY) {
      mapped.ignore_months = get(item, AUTO_CONFIG_GROUP.ignore_months) || [];
      mapped.ignore_weekdays = get(item, AUTO_CONFIG_GROUP.ignore_weekdays) || [];
      mapped.ignore_days = get(item, AUTO_CONFIG_GROUP.ignore_days) || [];
      mapped.ignore_hours = ignoreHours.length > 0 ? ignoreHours : null;
    }

    const itemId = get(item, "id");
    if (!isNil(itemId) && !Number.isNaN(toNumber(itemId))) {
      mapped.id = toNumber(itemId);
    }
    return removeNullValues(mapped);
  });
};

// Helper function to map conditional config items to groups for update (includes id if exists)
const mapConditionalConfigGroupsForUpdate = (conditionalConfigItems) => {
  if (!Array.isArray(conditionalConfigItems)) return [];
  return conditionalConfigItems.map((item) => {
    const condTimeType = get(item, AUTO_CONFIG_GROUP.cond_time_type);

    // Only map ignore_hours if cond_time_type is DAILY
    const ignoreHours =
      condTimeType === DAILY
        ? get(item, AUTO_CONFIG_GROUP.ignore_hours, [])
            .map(mapTimeRange)
            .filter((hr) => hr !== null)
        : [];

    // Only map applied_times if cond_time_type is SPECIFIED_DAY
    const condApplyHours =
      condTimeType === SPECIFIED_DAY
        ? get(item, AUTO_CONFIG_GROUP.applied_times, [])
            .map(mapTimeRange)
            .filter((hr) => hr !== null)
        : [];

    const mapped = {
      name: get(item, AUTO_CONFIG_GROUP.name) || "",
      priority: get(item, AUTO_CONFIG_GROUP.priority) || 1,
      cond_time_type: condTimeType || null,
      group_operator: get(item, AUTO_CONFIG_GROUP.group_operator) || null,
      group_type:
        get(item, AUTO_CONFIG_ACTION.group_type, GROUP_TYPE_AUTO_CONDITION) ||
        null,
      conditions: mapConditionsForUpdate(
        get(item, AUTO_CONFIG_CONDITION.conditions, [])
      ),
      actions: mapActionsForUpdate(get(item, AUTO_CONFIG_ACTION.actions, [])),
      daily_limit: get(item, AUTO_CONFIG_GROUP.daily_limit, null),
      time_interval_execute: get(
        item,
        AUTO_CONFIG_GROUP.time_interval_execute,
        null
      ),
    };

    if (condTimeType === SPECIFIED_DAY) {
      mapped.cond_apply_days = get(item, AUTO_CONFIG_GROUP.applied_days) || [];
      mapped.cond_apply_hours =
        condApplyHours.length > 0 ? condApplyHours : null;
      mapped.cond_time = get(item, AUTO_CONFIG_GROUP.cond_time, null);
    } else if (condTimeType === DAILY) {
      mapped.ignore_months = get(item, AUTO_CONFIG_GROUP.ignore_months) || [];
      mapped.ignore_weekdays = get(item, AUTO_CONFIG_GROUP.ignore_weekdays) || [];
      mapped.ignore_days = get(item, AUTO_CONFIG_GROUP.ignore_days) || [];
      mapped.ignore_hours = ignoreHours.length > 0 ? ignoreHours : null;
    }

    const itemId = get(item, "id");
    if (!isNil(itemId) && !Number.isNaN(toNumber(itemId))) {
      mapped.id = toNumber(itemId);
    }
    return removeNullValues(mapped);
  });
};

export const UpdateRuleMapper = {
  mapToModel: (values) => {
    const autoBudgetConfigItems = get(
      values,
      ADS_RULE_SCRIPT.auto_budget_config_items,
      []
    );
    const conditionalConfigItems = get(
      values,
      ADS_RULE_SCRIPT.conditional_config_items,
      []
    );

    const groupAutoInitStatus = get(
      values,
      ADS_RULE_SCRIPT.auto_budget_config,
      false
    );
    const groupAutoConditionStatus = get(
      values,
      ADS_RULE_SCRIPT.conditional_adjustment_config,
      false
    );

    const mappedAutoInits = groupAutoInitStatus
      ? mapAutoBudgetConfigGroupsForUpdate(autoBudgetConfigItems)
      : [];
    const mappedAutoConditions = groupAutoConditionStatus
      ? mapConditionalConfigGroupsForUpdate(conditionalConfigItems)
      : [];

    const adjustmentAutoInits =
      mappedAutoInits.length > 0 ? mappedAutoInits : null;
    const adjustmentAutoConditions =
      mappedAutoConditions.length > 0 ? mappedAutoConditions : null;

    const result = {
      connector_channel_code: get(
        values,
        ADS_RULE_SCRIPT.channel,
        DEFAULT_CHANNEL
      ),
      advertiser_id: Number(get(values, ADS_RULE_SCRIPT.advertiser)),
      campaign_id: Number(get(values, ADS_RULE_SCRIPT.campaign)),
      group_auto_condition_status: booleanToNumber(groupAutoConditionStatus),
      group_auto_init_status: booleanToNumber(groupAutoInitStatus),
      name: get(values, ADS_RULE_SCRIPT.name, "") || null,
      status: booleanToNumber(get(values, ADS_RULE_SCRIPT.status, false)),
      adjustment_auto_inits: adjustmentAutoInits,
      adjustment_auto_conditions: adjustmentAutoConditions,
      created_by: get(values, "created_by", null),
    };

    return removeNullValues(result);
  },
};
