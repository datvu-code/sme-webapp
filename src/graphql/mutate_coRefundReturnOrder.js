import gql from "graphql-tag";

export default gql`
mutation coRefundReturnOrder($refund_data: RefundDataInput!, $return_order_id: Int!) {
  coRefundReturnOrder(refund_data: $refund_data, return_order_id: $return_order_id) {
    message
    return_order_id
    success
    return_order_ref_id
  }
}
`;
