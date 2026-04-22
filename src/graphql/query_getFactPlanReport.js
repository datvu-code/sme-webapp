import gql from 'graphql-tag';

export default gql`
query getFactPlanReport($fact_plan_report_id: Int!, $store_id: Int!) {
  getFactPlanReport(fact_plan_report_id: $fact_plan_report_id, store_id: $store_id) {
    group_fields {
      group_name
      last_updated_at
      fields {
        code
        name
        tooltip
      }
    }
    field_percent
    group_month_fields {
      code
      gap
      last_updated_at
      plan_last_updated_at
      operation_analysis_count
      name
      plan
      result
      dim_report_date_id
      from_date
      to_date
      result_locked
      result_last_locked_at
      aggregated_status
    }
    group_week_fields {
      name
      result_last_locked_at
      last_updated_at
      dim_report_date_id
      operation_analysis_count
      from_date
      to_date
      is_related
      week_fields{
          name
          code
          plan
          result
          result_locked
          gap
      }
    }
    message
    success
    field_dynamic
    field_manual
    field_static
    field_plan_static
    field_locked
    manual_non_progressive_keys
  }
}


`;
