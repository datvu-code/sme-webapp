import gql from "graphql-tag";

export default gql`
  query adsGetRuleAdjustment($id: Int!) {
    adsGetRuleAdjustment(id: $id) {
      status
      name
      updated_at
      group_auto_init_status
      group_auto_condition_status
      connector_channel_code
      campaign_id
      advertiser_id
      campaign {
        id
        name
      }
      adjustment_auto_inits {
        auto_config_rule_id
        cond_apply_days
        cond_time
        cond_time_type
        daily_limit
        group_operator
        ignore_days
        id
        group_type
        ignore_months
        ignore_weekdays
        name
        priority
        time_interval_execute
        initItems {
          budget
          roas_value
          id
          cond_time
        }
        ignore_hours {
          end_time
          start_time
        }
        conditions {
          auto_config_group_id
          auto_config_rule_id
          compare_operator
          compare_type
          compare_unit
          first_compare_time
          compare_value
          id
          metric_compare
          metric_name
          object
          second_compare_time
        }
        cond_apply_hours {
          end_time
          start_time
        }
        actions {
          adjustment_max_value
          adjustment_min_value
          adjustment_type
          adjustment_unit
          adjustment_value
          auto_config_group_id
          auto_config_rule_id
          id
          target_metric_name
        }
      }

      adjustment_auto_conditions {
        auto_config_rule_id
        cond_apply_days
        cond_time
        cond_time_type
        daily_limit
        group_operator
        ignore_days
        id
        group_type
        ignore_months
        ignore_weekdays
        name
        priority
        time_interval_execute
        initItems {
          budget
          roas_value
          id
          cond_time
        }
        ignore_hours {
          end_time
          start_time
        }
        conditions {
          auto_config_group_id
          auto_config_rule_id
          compare_operator
          compare_type
          compare_unit
          first_compare_time
          compare_value
          id
          metric_compare
          metric_name
          object
          second_compare_time
        }
        cond_apply_hours {
          end_time
          start_time
        }
        actions {
          adjustment_max_value
          adjustment_min_value
          adjustment_type
          adjustment_unit
          adjustment_value
          auto_config_group_id
          auto_config_rule_id
          id
          target_metric_name
        }
      }
    }
  }
`;
