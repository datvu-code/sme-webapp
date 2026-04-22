import gql from 'graphql-tag';

export default gql`
    mutation importFactPlanReport($dim_report_date_id: Int!, $file_url: String!, $store_id: Int!) {
        importFactPlanReport(dim_report_date_id: $dim_report_date_id, file_url: $file_url, store_id: $store_id) {
            message
            success
            total
            total_error
            total_success
            list_error {
                code
                error_msg
            }
        }
    }

`;
