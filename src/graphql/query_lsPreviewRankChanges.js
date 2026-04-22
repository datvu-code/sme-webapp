import gql from "graphql-tag";
export default gql`
  query lsPreviewRankChanges($previewInput: PreviewRankChangesInput!) {
    lsPreviewRankChanges(previewInput: $previewInput) {
      data {
        description
        action
        affectedCustomers
        rankChanges {
          toRankName
          fromRankName
          customerCount
          changeDescription
        }
      }
      message
      success
    }
  }
`;
