import gql from "graphql-tag";

export default gql`
  mutation coValidateExcelImportWarehouse(
    $file_url: String!
  ) {
    coValidateExcelImportWarehouse(
      file_url: $file_url
    ) {
      list_error {
        error_msg
        tracking_number
      }
      list_pass {
        type_return
        object_data {
          logisticsPackages {
            id
            tracking_number  
            order_id
            system_package_number
            package_number
            store_id  
            ref_order_id 
            order { 
              connector_channel_code 
              fulfillment_provider_type 
              id 
              ref_id
              ref_number
              ref_store_id 
              sme_id
              source 
              status
              store_id
            }
            orderItems { 
              order_item_transaction_id 
              connector_channel_code
              id 
              order_id
              is_combo  
              product_name 
              quantity_purchased
              ref_order_id
              ref_product_id  
              ref_variant_id  
              variant_name
              variant_image 
              variant_sku  
              sc_product_id
              sc_variant_id 
              store_id
              sme_product_id
              sme_variant_id 
              is_combo
              comboItems {  
                id
                order_item_transaction_id
                order_item_id
                sme_variant_id  
                purchased_quantity 
              }
            }
          }
          returnOrder {
            id
            order_id
            ref_return_id
            connector_channel_code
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
              connector_channel_code
              id
              item_price
              orderItem {
                comboItems {
                  connector_channel_code
                  id
                  order_item_id
                  purchased_quantity
                  sme_id
                  sme_variant_id
                  store_id
                }
                connector_channel_code
                id
                is_combo
                order_id
                product_name
                quantity_purchased
                ref_product_id
                ref_variant_id
                sc_product_id
                sc_variant_id
                sme_product_id
                sme_variant_id
                store_id
                variant_image
                variant_name
                variant_sku
              }
              order_id
              order_item_id
              ref_product_id
              ref_variant_id
              return_order_id
              return_quantity
              sme_id
              sme_variant_id
              store_id
            }
            store_id
            tracking_number
          }
        }
      }
      message
      success
      total
      total_error
      total_success
    }
  }
`;
