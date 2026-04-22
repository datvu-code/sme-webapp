import gql from "graphql-tag";

export default gql`
  mutation coUpdateInfoDisputeOrders(
    $order_ids: [Int!]!
    $dispute_deadline: Int
    $dispute_fail_reason: String
    $dispute_status: String
    $is_damaged: Int
  ) {
    coUpdateInfoDisputeOrders(
      order_ids: $order_ids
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
