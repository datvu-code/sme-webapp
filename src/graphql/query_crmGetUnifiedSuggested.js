import gql from "graphql-tag";
import { model_customer } from "./query_crmGetCustomers";
// đã check
export default gql`
  query crmGetUnifiedSuggested($page: Int!, $per_page: Int!, $search: SearchUnifiedSuggested, $unified_id: Int) {
    crmGetUnifiedSuggested(page: $page, per_page: $per_page, search: $search, unified_id: $unified_id) {        
       suggested {
        id
        crmCustomer {
          ${model_customer}
        }
        crm_customer_id
        evidences {
          field
          value
        }
       }
       total
    }
  }
`;
