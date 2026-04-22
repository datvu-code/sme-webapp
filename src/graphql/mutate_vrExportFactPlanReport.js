import gql from 'graphql-tag';

export default gql`
    mutation vrExportFactPlanReport($fact_plan_report_id: Int!, $store_id: Int!) {
        vrExportFactPlanReport(fact_plan_report_id: $fact_plan_report_id, store_id: $store_id) {
            link
            message
            success
        }
    }
`