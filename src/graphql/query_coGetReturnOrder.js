import gql from "graphql-tag";

export default gql`
  query coGetReturnOrder($q: String, $search_type: String,$context: String) {
    coGetReturnOrder(q: $q, search_type: $search_type, context: $context) {
      success
      message
      data {
        connector_channel_code
        id
        order_id
        ref_return_id
        refund_total
        store_id
        tracking_number
        logisticsPackages {
          tracking_number
        } 
        order {
          fulfillment_provider_type
          orderItems {
            id
            connector_channel_code
            comboItems {
              order_item_transaction_id
              sme_variant_id
              purchased_quantity
            }
            created_at
            is_combo
            paid_price
            product_name
            quantity_purchased
            ref_product_id
            ref_variant_id
            sc_variant_id
            sme_variant_id
            variant_image
            variant_sku
          }
          ref_id
          ref_store_id 
          source
        }
        returnOrderItems {
          id
          return_quantity
          orderItem {
            id
            comboItems {
              order_item_transaction_id
              sme_variant_id
              purchased_quantity
            }
            connector_channel_code
            created_at
            is_combo
            paid_price
            product_name
            quantity_purchased
            ref_product_id
            ref_variant_id
            sc_variant_id
            sme_variant_id
            variant_image
            variant_sku
          }
        }
      }
    }
  }
`;
