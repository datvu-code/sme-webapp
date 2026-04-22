import { useMemo } from "react";
import { useIntl } from "react-intl";

export const AUTO_CONFIG_GROUP = {
  name: "name",
  priority: "priority",
  cond_time_type: "cond_time_type",
  ignore_months: "ignore_months",
  ignore_weekdays: "ignore_weekdays",
  ignore_days: "ignore_days",
  ignore_hours: "ignore_hours",
  applied_days: "cond_apply_days",
  applied_times: "cond_apply_hours",
  cond_time: "cond_time",
  budget: "budget",
  roas: "roas_value",
  compare_type: "compare_type",
  group_operator: "group_operator",
  daily_limit: "daily_limit",
  time_interval_execute: "time_interval_execute",
};

export const AUTO_CONFIG_ACTION = {
  actions: "actions",
  enabled: "enabled",
  adjustment_max_value: "adjustment_max_value",
  adjustment_min_value: "adjustment_min_value",
  adjustment_type: "adjustment_type",
  adjustment_unit: "adjustment_unit",
  adjustment_value: "adjustment_value",
  auto_config_group_id: "auto_config_group_id",
  auto_config_rule_id: "auto_config_rule_id",
  id: "id",
  target_metric_name: "target_metric_name",
  group_type: "group_type",
};

export const AUTO_CONFIG_CONDITION = {
  conditions: "conditions",
  object: "object",
  metric_name: "metric_name",
  metric_compare: "metric_compare",
  compare_value: "compare_value",
  compare_unit: "compare_unit",
  compare_operator: "compare_operator",
  compare_type: "compare_type",
  compare_time_type: "compare_time_type",
  auto_config_group_id: "auto_config_group_id",
  auto_config_rule_id: "auto_config_rule_id",
  target_metric_name: "target_metric_name",
  first_compare_time: "first_compare_time",
  second_compare_time: "second_compare_time",
};

export const ADS_RULE_SCRIPT = {
  name: "name",
  status: "status",
  channel: "connector_channel_code",
  advertiser: "advertiser_id",
  campaign: "campaign_id",
  auto_budget_config: "group_auto_init_status",
  auto_budget_config_items: "adjustment_auto_inits",
  budget_schedule_items: "init_items",
  conditional_config_items: "adjustment_auto_conditions",
  conditional_adjustment_config: "group_auto_condition_status",
};

export class TemplateField {
  constructor(args) {
    this.required = !!args?.required ? args.required : false; //
    this.disable = !!args?.disable ? args.disable : false;
    this.checkDisable = !!args?.checkDisable ? args.checkDisable : null;
    this.label = args?.label || "";
    this.placeholder = args?.placeholder || "";
    this.name = args?.name || "";
    this.minValue = args?.minValue || null;
    this.maxValue = args?.maxValue || null;
  }

  setName(name) {
    this.name = name;
  }
}

export const useAdsRuleScript = () => {
  const { formatMessage } = useIntl();
  const scripts = useMemo(
    () => ({
      [ADS_RULE_SCRIPT.name]: new TemplateField({
        name: ADS_RULE_SCRIPT.name,
        label: formatMessage({ defaultMessage: "Tên quy tắc" }),
        placeholder: formatMessage({ defaultMessage: "Nhập tên quy tắc" }),
        required: true,
        maxLength: 150,
      }),
      [ADS_RULE_SCRIPT.status]: new TemplateField({
        name: ADS_RULE_SCRIPT.status,
        label: formatMessage({ defaultMessage: "Trạng thái" }),
      }),
      [ADS_RULE_SCRIPT.channel]: new TemplateField({
        name: ADS_RULE_SCRIPT.channel,
        label: formatMessage({ defaultMessage: "Sàn" }),
        placeholder: formatMessage({ defaultMessage: "Chọn sàn" }),
        required: true,
      }),
      [ADS_RULE_SCRIPT.advertiser]: new TemplateField({
        name: ADS_RULE_SCRIPT.advertiser,
        label: formatMessage({ defaultMessage: "Tài khoản quảng cáo" }),
        placeholder: formatMessage({
          defaultMessage: "Chọn tài khoản quảng cáo",
        }),
        required: true,
      }),
      [ADS_RULE_SCRIPT.campaign]: new TemplateField({
        name: ADS_RULE_SCRIPT.campaign,
        label: formatMessage({ defaultMessage: "Chiến dịch" }),
        required: true,
      }),
      [ADS_RULE_SCRIPT.auto_budget_config]: new TemplateField({
        name: ADS_RULE_SCRIPT.auto_budget_config,
        label: formatMessage({
          defaultMessage: "Cấu hình ngân sách và ROI tự động",
        }),
      }),
      [ADS_RULE_SCRIPT.auto_budget_config_items]: new TemplateField({
        name: ADS_RULE_SCRIPT.auto_budget_config_items,
        label: formatMessage({
          defaultMessage: "Danh sách cấu hình ngân sách",
        }),
      }),
      [ADS_RULE_SCRIPT.conditional_adjustment_config]: new TemplateField({
        name: ADS_RULE_SCRIPT.conditional_adjustment_config,
        label: formatMessage({
          defaultMessage: "Cấu hình điều chỉnh theo điều kiện",
        }),
      }),
    }),
    [formatMessage]
  );
  return scripts;
};
