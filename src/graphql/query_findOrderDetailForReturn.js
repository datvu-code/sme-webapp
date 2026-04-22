import gql from "graphql-tag";
// đã check
export default gql`
  query findOrderDetail($id: Int!, $context: String) {
    findOrderDetail(id: $id) { 
        connector_channel_code 
        created_at
        customer_id 
        customer { 
          birthdate
          connector_channel_code
          email
          full_name
          id
          is_new
          phone
          ref_id
          sex
          unified_id
        }
        customerRecipientAddress { 
          created_at
          district
          district_code
          full_address
          full_name
          id
          is_new
          phone
          state
          state_code
          ward
          ward_code
        }
        id 
        paid_price
        promotion_seller_amount 
        recipient_address_id
        ref_id
        source 
        status
        store_id 
        orderItems { 
          discount_seller_amount
          id
          is_gift
          original_price
          quantity_purchased
          ref_id
          sc_product_id
          sc_variant_id
          sme_product_id
          sme_variant_id
        }
        logisticsPackages { 
          id
          sme_warehouse_id 
        }
    }        
  }
`;