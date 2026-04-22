import gql from "graphql-tag";
// ---
export default gql`
  query scGetPackages(
    $order_by: String
    $order_by_type: String
    $page: Int!
    $per_page: Int!
    $search: SearchPackage = {}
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
    logistic_provider_error
    pack_no 
    pack_status  
    print_status  
    sc_warehouse_id    
    shipping_carrier   
    sme_warehouse_id 
    store_id 
    system_package_number   
    tracking_number  
    warehouse_bill_code
    order {
      expiring_soon  
      id  
      order_at  
      p_delivery_method  
      ref_id  
      ref_store_id 
      shipment_param_need_load 
      shipped_at  
      sme_note  
      source   
      status 
      tts_expired  
      rts_sla_time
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
    }
    orderItems {
      connector_channel_code 
      is_gift 
      product_name 
      quantity_purchased 
      ref_product_id  
      ref_variant_id 
      sc_variant_id 
      sme_variant_id 
      variant_image 
      variant_name 
      variant_sku 
      warehouse_error_message 
    }
    warehouse_error_message
  }
  scPackageAggregate(search: $search) {
    count
  }
}
`;