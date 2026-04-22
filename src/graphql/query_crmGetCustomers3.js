import gql from "graphql-tag";
// đã check
export default gql`
  query crmGetCustomers($page: Int!, $per_page: Int!, $search: SearchCustomer = {}, $list_id: [Int]) {
    crmGetCustomers(page: $page, per_page: $per_page, search: $search, list_id: $list_id) {
        customers {
            birthday
            customer_code
            email
            id
            is_new
            name
            phone
            ref_customer_id
            sc_customer_id     
        }
        total
    }
  }
`;
