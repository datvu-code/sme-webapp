import gql from "graphql-tag";

export default gql`
    query getFactPlanReportBySendMail($fact_plan_report_id: Int!, $store_id: Int!) {
        getFactPlanReportBySendMail(fact_plan_report_id: $fact_plan_report_id, store_id: $store_id) {
            month_report {
                code
                dim_report_date_id
                from_date
                gap
                last_updated_at
                name
                operation_analysis_count
                plan
                plan_last_updated_at
                result
                to_date
                result_locked
            }
            all_locked_keys
            next_week_report {
                code
                dim_report_date_id
                from_date
                gap
                last_updated_at
                name
                operation_analysis_count
                plan
                plan_last_updated_at
                result
                to_date
                result_locked
            }
            week_report {
                code
                dim_report_date_id
                from_date
                gap
                last_updated_at
                name
                operation_analysis_count
                plan
                plan_last_updated_at
                result
                to_date
                result_locked
            }
            success
            message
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
        }
    }
`;
