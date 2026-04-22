import gql from 'graphql-tag';

// export default gql`    
// mutation scExportReturnOrder($list_status: [String] = [], $list_store: [ScStoreDataInput!] = [], $time_to: Int!, $time_from: Int!, $is_old_order: Int) {
//     scExportReturnOrder(list_store: $list_store, time_from: $time_from, time_to: $time_to, list_status: $list_status, is_old_order: $is_old_order) {
//       message
//       success
//     }
//   }
// `;
export default gql` 
  mutation scExportReturnOrder($params_payload: SearchReturnOrder,$person_in_charge: String, $type: Int, $object_ids: [Int], $is_multiple_sheets: Int) {
    scExportReturnOrder(params_payload: $params_payload, person_in_charge: $person_in_charge, type: $type, object_ids: $object_ids, is_multiple_sheets: $is_multiple_sheets) {
      message
      success
    }
  }
`;