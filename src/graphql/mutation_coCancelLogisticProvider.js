import gql from 'graphql-tag';

export default gql`
mutation coCancelLogisticProvider($package_id: Int!) {
  coCancelLogisticProvider(package_id: $package_id) {
    package {
      id
      has_logistic
      has_warehouse
      packing_editable
      pack_status
      pending_editable
    }
    success
    message
  }
}
`;
