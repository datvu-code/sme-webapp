import gql from "graphql-tag";
// đã check
export const model_customer = `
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
            crmStore {
                connector_channel_code
                crm_customer_id
                id
                store_id
            }
            district_code
            email
            email_masked
            global_fb_id
            id
            is_blacklist
            last_order_at
            name
            note
            marital_status
            personal_id_code
            phone
            phone_masked
            province_code
            ref_customer_id
            seller_username
            sex
            status
            tax_code
            total_paid
            total_rating            
            updated_at    
`
export default gql`
  query crmGetCustomers($page: Int!, $per_page: Int!, $search: SearchCustomer = {}) {
    crmGetCustomers(page: $page, per_page: $per_page, search: $search) {
        customers {
          ${model_customer}
        }
        total
    }
  }
`;
