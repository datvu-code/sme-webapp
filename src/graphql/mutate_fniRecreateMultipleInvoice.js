import gql from 'graphql-tag';

export default gql`
    mutation fniRecreateMultipleInvoice($list_id: [Int!]) {
        fniRecreateMultipleInvoice(list_id: $list_id) {
            message
            success
            total
            total_error
            errors {
                code
                message
                finance_order_id
            }
        }
    }
`;
