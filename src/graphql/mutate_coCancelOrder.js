import gql from "graphql-tag";

export default gql`
mutation coCancelOrder( $list_package_id: [Int!]!) {
  coCancelOrder(list_package_id: $list_package_id) {
    list_fail {
      order_ref_id
      message
    }
    message
    success
    total_fail
    total_success
  }
}
`;
