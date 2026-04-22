import gql from "graphql-tag";
// đã check
export default gql`
  query crmFindCrmCustomerRecipientAddress($sc_recipient_address_id: Int, $crm_customer_id: Int) {
    crmFindCrmCustomerRecipientAddress(sc_recipient_address_id: $sc_recipient_address_id, crm_customer_id: $crm_customer_id) {
       id
    }
  }
`;
