import gql from "graphql-tag";

export default gql`
  mutation coUpdateInfoDisputeReturnOrders(
    $return_order_ids: [Int!]!
    $dispute_deadline: Int
    $dispute_fail_reason: String
    $dispute_status: String
    $is_damaged: Int
  ) {
    coUpdateInfoDisputeReturnOrders(
      return_order_ids: $return_order_ids
      dispute_deadline: $dispute_deadline
      dispute_fail_reason: $dispute_fail_reason
      dispute_status: $dispute_status
      is_damaged: $is_damaged
    ) {
      success
      message
    }
  }
`;
