import gql from 'graphql-tag';

export default gql`
mutation scAddTagsToPackages( $package_ids: [Int], $tag_ids: [Int]) {
  scAddTagsToPackages(package_ids: $package_ids, tag_ids: $tag_ids) {
    message
    success
  }
}
`;
