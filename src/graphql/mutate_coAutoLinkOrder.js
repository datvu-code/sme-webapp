import gql from "graphql-tag";

export default gql`
  mutation coAutoLinkOrder($list_package_id: [Int]) {
    coAutoLinkOrder(list_package_id: $list_package_id) {
      message
      success
      total
      total_error
      total_success
      list_error {
        error_msg
        key
      }
    }
  }
`;
