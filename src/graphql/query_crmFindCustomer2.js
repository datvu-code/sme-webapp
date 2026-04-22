import gql from "graphql-tag";

export default gql`
  query crmFindCustomer($id: Int, $sc_customer_id: Int) {
    crmFindCustomer(id: $id, sc_customer_id: $sc_customer_id) {        
        id
        crmCustomerUnified {
          id
        }             
    }
  }
`;
