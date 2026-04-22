import gql from "graphql-tag";

export default gql`
mutation coAutoSelectSmeWarehouseByPackage($package_id: Int!) {
  coAutoSelectSmeWarehouseByPackage(package_id: $package_id) {
    message
    success
  }
}
`;
