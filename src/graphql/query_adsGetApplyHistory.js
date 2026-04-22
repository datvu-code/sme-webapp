import gql from "graphql-tag";

export default gql`
  query adsGetApplyHistory($auto_config_rule_id: Int!, $apply_time: String!) {
    adsGetApplyHistory(
      auto_config_rule_id: $auto_config_rule_id
      apply_time: $apply_time
    ) {
      message
      success
      data {
        reason_skip
        apply_status
        apply_time
        auto_config_rule_id
        campaign_id
        campaign_name
        delay_time
        rule_name
        run_time
        group_auto_condition {
          apply_field_after {
            budget
            roas_value
            status
          }
          apply_field_before {
            budget
            roas_value
            status
          }
          actions {
            adjustment_max_value
            adjustment_min_value
            adjustment_type
            adjustment_unit
            adjustment_value
            auto_config_group_id
            auto_config_rule_id
            target_metric_name
          }
          id
          apply_status
          auto_config_rule_id
          change_data
          cond_apply_days
          cond_apply_hours {
            end_time
            start_time
          }
          cond_time
          cond_time_type
          conditions {
            apply_status
            auto_config_group_id
            auto_config_rule_id
            compare_operator
            compare_type
            compare_unit
            compare_value
            first_compare_time
            metric_compare
            metric_name
            object
            second_compare_time
          }
          daily_limit
          evidence {
            init_item {
              apply_status
              auto_config_group_id
              auto_config_rule_id
              budget
              cond_time
              id
              roas_value
            }
            validate_condition
            validate_daily_limit
            validate_execute_time
            validate_time_interval_execute
          }
          evidence_metric
          exception_message
          group_operator
          group_type
          id
          ignore_days
          ignore_hours {
            end_time
            start_time
          }
          ignore_months
          ignore_weekdays
          initItems {
            apply_status
            auto_config_group_id
            auto_config_rule_id
            budget
            cond_time
            roas_value
          }
          name
          priority
          reason_skip
          time_interval_execute
        }
        group_auto_init {
          apply_field_after {
            budget
            roas_value
          }
          apply_field_before {
            budget
            roas_value
          }
          actions {
            adjustment_max_value
            adjustment_min_value
            adjustment_type
            adjustment_unit
            adjustment_value
            auto_config_group_id
            auto_config_rule_id
            target_metric_name
          }
          id
          apply_status
          auto_config_rule_id
          change_data
          cond_apply_days
          cond_apply_hours {
            end_time
            start_time
          }
          cond_time
          cond_time_type
          conditions {
            apply_status
            auto_config_group_id
            auto_config_rule_id
            compare_operator
            compare_type
            compare_unit
            compare_value
            first_compare_time
            metric_compare
            metric_name
            object
            second_compare_time
          }
          daily_limit
          evidence {
            init_item {
              apply_status
              auto_config_group_id
              auto_config_rule_id
              budget
              cond_time
              roas_value
            }
            validate_condition
            validate_daily_limit
            validate_execute_time
            validate_time_interval_execute
          }
          evidence_metric
          exception_message
          group_operator
          group_type
          ignore_days
          ignore_hours {
            end_time
            start_time
          }
          ignore_months
          ignore_weekdays
          initItems {
            apply_status
            auto_config_group_id
            auto_config_rule_id
            budget
            cond_time
            created_at
            id
            roas_value
            sme_id
            updated_at
          }
          name
          priority
          reason_skip
          time_interval_execute
        }
      }
    }
  }
`;
