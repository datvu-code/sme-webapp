import gql from "graphql-tag";

export default gql`
  query cfGetConfigErpSetting($erp_system: String!) {
    cfGetConfigErpSetting(erp_system: $erp_system) {
      message
      success
      data {
        apply_store_ids
        auto_export_time
        erp_system
        is_auto
        is_verified
        provider_connected_id
        start_sync_at
        sme_id
        document_type
      }
    }
  }
`;
