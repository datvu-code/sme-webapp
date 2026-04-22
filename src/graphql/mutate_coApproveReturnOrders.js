import gql from 'graphql-tag';

export default gql`
mutation coApproveReturnOrders($list_return_order_id: [Int!]!) {
  coApproveReturnOrders(list_return_order_id: $list_return_order_id) {
    list_fail {
      message
      return_order_id
      return_order_ref_id
    }
    success
    message
    total_fail
    total_success
    }
  }

`;
