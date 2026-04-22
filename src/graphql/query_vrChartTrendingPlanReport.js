import gql from 'graphql-tag';

export default gql`
query vrChartTrendingPlanReport($fact_plan_report_id: Int, $report_type: String, $store_id: Int!, $is_locked: Int) {
    vrChartTrendingPlanReport(store_id: $store_id, report_type: $report_type, fact_plan_report_id: $fact_plan_report_id, is_locked: $is_locked) {
        rows {
            from_date
            name
            nmv
            nmv_plan
            to_date
            type
            nmv_growth_rate
            gmv_rate
        }
        message
        success
    }
}

`;
