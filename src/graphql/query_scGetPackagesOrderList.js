import gql from "graphql-tag";
// --
export default gql`
  query scGetPackages(
    $order_by: String
    $order_by_type: String
    $page: Int!
    $per_page: Int!
    $search: SearchPackage = {}
     $context: String
  ) {
    scGetPackages(
        order_by: $order_by
        order_by_type: $order_by_type
        page: $page
        per_page: $per_page
        search: $search
    ) {
    connector_channel_code 
    connector_channel_error 
    id 
    logistic_provider_connected_id 
    logistic_provider_error 
    logistics_status 
    pack_no  
    pack_status 
    print_status  
    sc_warehouse_id    
    sf_session_pick_id 
    shipping_carrier 
    shipping_type 
    sme_warehouse_id  
    store_id 
    system_package_number 
    tags {
      id
      name
    }
    tracking_number 
    warehouse_error_message 
    order {
      connector_channel_code 
      expiring_soon 
      fulfillment_provider_type 
      id 
      is_imported
      is_old_order 
      logistic_fail 
      order_at 
      p_delivery_method 
      paid_price 
      payment_method 
      ref_gsgn 
      ref_id 
      ref_store_id 
      shipment_param_need_load  
      shipped_at 
      sme_note 
      source 
      status  
      store_id 
      tts_expired 
      rts_sla_time
      returnOrder { 
        order_id 
        returnOrderItems {  
          connector_channel_code
          id 
          order_item_id 
          return_quantity 
        }
        tracking_number
      }
      shipment_param_payload { 
        pickup {
          address_list {
            address_id
            address_flag
            address
            city
            district
            state
            time_slot_list {
              date
              time_text
              pickup_time_id
            }
          }
        }
      }
      customerRecipientAddress { 
        full_name 
        state 
      }
    }
    orderItems {  
      connector_channel_code 
      id  
      is_combo 
      is_gift  
      product_name 
      quantity_purchased 
      ref_product_id 
      ref_variant_id 
      sc_product_id
      sc_variant_id 
      show_link 
      sme_variant_id 
      variant_image 
      variant_name 
      variant_sku 
      warehouse_error_message 
      comboItems { 
        order_item_transaction_id 
        purchased_quantity 
        sme_variant_id  
      }
    }
    sessionPickup {  
      code
    }
    warning_wh_step
  }
  scPackageAggregate(search: $search) {
    count
  }
}
`;