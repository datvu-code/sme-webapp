import gql from "graphql-tag";
import { model_customer } from "./query_crmGetCustomers";
// đã check
export default gql`
  query crmGetCustomersByUnified($page: Int, $per_page: Int, $unified_id: Int!) {
    crmGetCustomersByUnified(page: $page, per_page: $per_page, unified_id: $unified_id) { 
      data {
        ${model_customer}
      }
      total       
    }
  }
`;
