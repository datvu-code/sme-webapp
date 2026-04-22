import gql from "graphql-tag";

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
    store_id        
    connector_channel_code  
    created_at
    pack_no         
    is_sio          
    tracking_number 
    sc_warehouse_id     
    provider_or_error
    pack_status         
    shipment_label_status
    warehouse_error_message
    logistic_provider_error
    system_package_number 
    connector_channel_error 
    shipping_carrier    
    shipping_type
    package_number
    print_status        
    order {
      tts_expired       
      expiring_soon     
      sync_error
      fulfillment_provider_type
      logistic_fail
      connector_channel_code
      source    
      sme_note  
      status    
      id        
      ref_id    
      order_at  
      ref_store_id  
      p_delivery_method 
      shipped_at  
    }
    id                
    sme_warehouse_id  
    orderItems {  
      order_item_transaction_id
      ref_product_id    
      ref_variant_id      
      is_gift
      connector_channel_code  
      product_name
      variant_name
      warehouse_error_message 
      variant_image
      variant_sku
      quantity_purchased
      sme_variant_id    
      sc_variant_id
    }
  }
  scPackageAggregate(search: $search) {
    count
  }    
}
`;
