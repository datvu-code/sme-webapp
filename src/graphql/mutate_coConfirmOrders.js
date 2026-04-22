import gql from 'graphql-tag';

export default gql`
    mutation coConfirmOrders($list_order_id: [Int!]!) {
        coConfirmOrders(list_order_id: $list_order_id) {
            message
            success
            list_fail {
                message
                order_id
            }
            total_fail
            total_success
        }
    }
`;