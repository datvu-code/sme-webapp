import gql from "graphql-tag";

export default gql`
  mutation coUpdateInfoDisputeReturnOrder(
    $return_order_id: Int!
    $dispute_deadline: Int
    $dispute_fail_reason: String
    $dispute_status: String
    $is_damaged: Int
  ) {
    coUpdateInfoDisputeReturnOrder(
      return_order_id: $return_order_id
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
