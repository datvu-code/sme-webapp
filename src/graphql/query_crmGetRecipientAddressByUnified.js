import gql from "graphql-tag";
// đã check
export default gql`
  query crmGetRecipientAddressByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetRecipientAddressByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            address
            address_masked
            connector_channel_code
            created_at
            crm_customer_id
            sc_recipient_address_id
            district_code
            email
            email_masked
            id
            name
            phone
            phone_masked
            updated_at
            province_code
            sme_id
            ward_code
            wards_name
        }
        total
    }
  }
`;
