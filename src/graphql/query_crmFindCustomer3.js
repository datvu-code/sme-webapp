import gql from "graphql-tag";
// đã check
export default gql`
  query crmFindCustomer($sc_customer_id: Int) {
    crmFindCustomer(sc_customer_id: $sc_customer_id) {        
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
  }
`;
