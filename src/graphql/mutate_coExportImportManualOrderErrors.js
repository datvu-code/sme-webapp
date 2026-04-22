import gql from "graphql-tag";

export default gql`
  mutation coExportImportManualOrderErrors($tracking_id: Int) {
    coExportImportManualOrderErrors(tracking_id: $tracking_id) {
        file_url
        filename
        message
        success
        total_errors
    }
  }
`;