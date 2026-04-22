import gql from 'graphql-tag';

export default gql`
    mutation upSetFactPlanReport($code: String!, $dim_report_date_id: Int!, $report_type: String!, $store_id: Int!, $value: Float) {
        upSetFactPlanReport(code: $code, dim_report_date_id: $dim_report_date_id, report_type: $report_type, store_id: $store_id, value: $value) {
            message
            success
        }
    }

`