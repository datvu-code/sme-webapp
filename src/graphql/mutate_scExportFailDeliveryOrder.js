import gql from 'graphql-tag';

export default gql` 
  mutation scExportFailDeliveryOrder($params_payload: SearchFailDeliveryOrder,$person_in_charge: String, $type: Int, $object_ids: [Int], $is_multiple_sheets: Int) {
    scExportFailDeliveryOrder(params_payload: $params_payload, person_in_charge: $person_in_charge, type: $type, object_ids: $object_ids, is_multiple_sheets: $is_multiple_sheets) {
      message
      success
    }
  }
`;