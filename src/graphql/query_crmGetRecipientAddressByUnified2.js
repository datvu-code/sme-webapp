import gql from "graphql-tag";
// đã check
export default gql`
  query crmGetRecipientAddressByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetRecipientAddressByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            address
            created_at
            crm_customer_id 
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
    }
  }
`;
