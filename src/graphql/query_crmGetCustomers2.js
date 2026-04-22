import gql from "graphql-tag";
// đã check
export default gql`
  query crmGetCustomers($page: Int!, $per_page: Int!, $search: SearchCustomer = {}) {
    crmGetCustomers(page: $page, per_page: $per_page, search: $search) {
        customers {
            address
            birthday
            connector_channel_code
            crmCustomerRecipientAddress {
              address
              created_at
              district_code
              district_name
              id
              is_new
              name
              phone
              province_code
              province_name
              sc_recipient_address_id
              ward_code
              wards_name
            }
            customer_code       
            district_code
            email
            id
            is_new
            name
            phone
            province_code
            ref_customer_id
            sc_customer_id
            sex        
            ward_code
        }
        total
    }
  }
`;
