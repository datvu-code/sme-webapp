import gql from 'graphql-tag';

export default gql`
mutation coCancelWarehouse($package_id: Int!) {
  coCancelWarehouse(package_id: $package_id) {
    package {
      id
      has_logistic
      has_warehouse
      pack_status
      packing_editable
      pending_editable
    }
    success
    message
  }
}
`;
