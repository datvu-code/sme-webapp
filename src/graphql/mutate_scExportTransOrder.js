import gql from "graphql-tag";

export default gql`
  mutation scExportTransOrder(
    $is_multiple_sheets: Int
    $object_ids: [Int]
    $params_payload: SearchPackage
    $person_in_charge: String
    $type: Int
  ) {
    scExportTransOrder(
      is_multiple_sheets: $is_multiple_sheets
      object_ids: $object_ids
      params_payload: $params_payload
      person_in_charge: $person_in_charge
      type: $type
    ) {
      job_tracking_export_order
      message
      success
    }
  }
`;
