import gql from "graphql-tag";

export default gql`
    mutation cfImportDataFinanceCustomer($file_url: String!) {
        cfImportDataFinanceCustomer(file_url: $file_url) {
            message
            success
            result {
                total
                total_error
                total_success
            }
            list_error {
                error_message
                order_ref_id
            }
        }
    }
`