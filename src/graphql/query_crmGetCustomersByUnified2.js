import gql from "graphql-tag";
import { model_customer } from "./query_crmGetCustomers";
// đã check
export default gql`
  query crmGetCustomersByUnified($page: Int, $per_page: Int, $unified_id: Int!) {
    crmGetCustomersByUnified(page: $page, per_page: $per_page, unified_id: $unified_id) { 
      data {
            connector_channel_code  
            customer_code    
            email
            id
            is_blacklist
            last_order_at
            name
            personal_id_code
            phone
            ref_customer_id
            sc_customer_id
            sex
            status
            tax_code
            updated_at  
      }
    }
  }
`;
