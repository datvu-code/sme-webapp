import gql from "graphql-tag";
// đã check
export const unified_customer_in_order = `
            address
            address_masked
            birthday
            count_order
            count_product  
            customer_code       
            district_code
            email
            email_masked
            id
            last_order_at
            name
            phone
            phone_masked
            province_code
            sex
            total_paid
            total_rating            
            updated_at
`
export default gql`
  query crmGetCustomersUnified($page: Int!, $per_page: Int!, $search: SearchCustomerUnified = {}, $has_suggest: Int, $list_id:[Int]) {
    crmGetCustomersUnified(page: $page, per_page: $per_page, search: $search, has_suggest: $has_suggest, list_id: $list_id) {
        customers {
            ${unified_customer_in_order}
        }
    }
  }
`;


/**
 * cần:
 * ref_customer_id
 * 
 */