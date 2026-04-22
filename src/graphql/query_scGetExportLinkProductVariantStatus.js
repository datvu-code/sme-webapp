import gql from "graphql-tag";

export default gql`
  query scGetExportLinkProductVariantStatus($tracking_id: String) {
    scGetExportLinkProductVariantStatus(tracking_id: $tracking_id) {
      file_name
      message
      status
      success
      tracking_id
      url
    }
  }
`;
