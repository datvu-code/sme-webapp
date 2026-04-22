import gql from "graphql-tag";
// đã check
export default gql`
  query crmFindCustomerUnified($id: Int) {
    crmFindCustomerUnified(id: $id) {        
            address
            address_masked
            assigned_staff
            birthday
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
            crmUnifiedSuggested {
              crm_customer_id
            }
            crmCustomer {
              id
            }
            district_code
            email
            email_masked
            global_fb_id
            id
            is_blacklist
            is_new
            last_order_at
            marital_status
            name
            note
            personal_id_code
            phone
            phone_masked
            province_code
            sex
            status
            tax_code
            total_paid
            total_rating            
            updated_at   
            ward_code
    }
  }
`;

// Thiếu field seller_username