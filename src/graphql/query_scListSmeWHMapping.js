import gql from 'graphql-tag';

export default gql`
query scListSmeWHMapping($is_process_order: Int, $store_id: Int) {
  scListSmeWHMapping(is_process_order: $is_process_order, store_id: $store_id) {
    sme_warehouse_id
  }
}`;
