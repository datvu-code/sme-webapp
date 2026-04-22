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
    id 
    pack_status 
    store_id
    tracking_number 
    order {
      id 
      is_imported
      order_at
      paid_price 
      payment_method 
      ref_id 
      shipment_param_need_load  
      source 
      status  
      customerRecipientAddress { 
        full_name 
        state 
      }
    }
    orderItems {  
      id  
      is_combo 
      is_gift  
      product_name 
      sme_product_name 
      quantity_purchased 
      ref_product_id 
      ref_variant_id 
      sc_product_id
      sc_variant_id 
      show_link 
      sme_variant_id 
      sme_variant_name 
      variant_image 
      variant_name 
      variant_sku 
    }
  }
  scPackageAggregate(search: $search) {
    count
  }
}
`;