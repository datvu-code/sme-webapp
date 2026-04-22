import gql from "graphql-tag";

export default gql`
mutation coCreateLogisticOrder($package_id: Int!) {
  coCreateLogisticOrder(package_id: $package_id) {
    message
    success
  }
}
`;
