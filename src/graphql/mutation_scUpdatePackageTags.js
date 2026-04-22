import gql from 'graphql-tag';

export default gql`
mutation scUpdatePackageTags( $package_id: Int!, $tag_ids: [Int]) {
  scUpdatePackageTags(package_id: $package_id, tag_ids: $tag_ids) {
    message
    success
  }
}
`;
