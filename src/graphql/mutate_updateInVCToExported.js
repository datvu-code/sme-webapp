import gql from 'graphql-tag';

export default gql`
    mutation updateInVCToExported($list_id: [Int!]!) {
        updateInVCToExported(list_id: $list_id) {
            finance_order_codes_pass
            message
            success
            finance_order_codes_error {
                error_code
                finance_order_code
                message
            }
        }
    }

`