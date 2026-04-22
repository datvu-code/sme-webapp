import gql from "graphql-tag";

export default gql`
  mutation CoApproveOrder($list_order_id: [Int!]!) {
    CoApproveOrder(list_order_id: $list_order_id) {
      list_fail {
        message
        order_ref_id
      }
      message
      success
      total_fail
      total_success
    }
  }
`;
