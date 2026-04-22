import gql from "graphql-tag";

export default gql`
  query ScExportLinkProductVariantOutput($tracking_id: String) {
    ScExportLinkProductVariantOutput(tracking_id: $tracking_id) {
      file_name
      message
      status
      success
      tracking_id
      url
    }
  }
`;
