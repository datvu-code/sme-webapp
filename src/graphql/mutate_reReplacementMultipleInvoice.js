import gql from "graphql-tag";

export default gql`
    mutation reReplacementMultipleInvoice($list_id: [Int]) {
        reReplacementMultipleInvoice(list_id: $list_id) {
            message
            success
            total
            total_error
            errors {
                code
                finance_order_id
                message
            }
        }
    }
`;
