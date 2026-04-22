import gql from "graphql-tag";
// đã check
export default gql`
  query crmFindCustomer($id: Int, $sc_customer_id: Int) {
    crmFindCustomer(id: $id, sc_customer_id: $sc_customer_id) {        
        address
        address_masked
        connector_channel_code
        count_order
        count_product  
        customer_code      
        crmStore {
            connector_channel_code
            crm_customer_id
            id
            store_id
        }
        district_code
        email
        email_masked
        id
        is_new
        last_order_at
        name
        personal_id_code
        phone
        phone_masked
        province_code
        ref_customer_id
        seller_username
        sex
        tax_code
        total_paid
        total_rating                
        ward_code
        wards_name
    }
  }
`;
