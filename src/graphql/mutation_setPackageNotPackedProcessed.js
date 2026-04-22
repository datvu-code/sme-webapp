import gql from 'graphql-tag';

export default gql`
mutation setPackageNotPackedProcessed($list_package_id: [Int!]!) {
  setPackageNotPackedProcessed(list_package_id: $list_package_id) {
    success
    message
  }
}
`;
