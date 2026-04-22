import gql from 'graphql-tag';

export default gql`
    mutation coChangeOrderItemInventoryLocation($is_combo_item: Int!, $item_id: Int!, $list_quantity_expired: [QuantityExpiredInput!]!) {
    coChangeOrderItemInventoryLocation(is_combo_item: $is_combo_item, item_id: $item_id, list_quantity_expired: $list_quantity_expired) {
      message
      success
    }
  }
`;
