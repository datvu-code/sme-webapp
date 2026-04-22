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
        crmTag {
            created_at
            id
            sme_id
            title
            updated_at
        }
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
        last_order_at
        name
        phone
        phone_masked
        seller_username
        ref_customer_id
        province_code
        total_paid
        sme_id
        ward_code
        wards_name
        total_rating                
    }
  }
`;
