import gql from "graphql-tag";
import { unified_customer_in_order } from "./query_crmGetCustomersUnified2";
// đã check
export default gql`
  query crmFindCustomerUnified($id: Int) {
    crmFindCustomerUnified(id: $id) {        
            ${unified_customer_in_order}
    }
  }
`;

// Thiếu field seller_username