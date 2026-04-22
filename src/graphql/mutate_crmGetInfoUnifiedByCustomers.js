import gql from "graphql-tag";
// đã check
export default gql`
  mutation crmGetInfoUnifiedByCustomers($list_customer_id: [Int], $unified_id: Int!) {
    crmGetInfoUnifiedByCustomers(list_customer_id: $list_customer_id, unified_id: $unified_id) {        
      customer_unified {
        address
        address_masked
        assigned_staff
        birthday
        count_order
        count_product
        created_at
        # crmTag {
        #   created_at
        #   id
        #   sme_id
        #   title
        #   updated_at
        # }
        customer_code
        district_code
        email
        email_hash
        email_masked
        email_norm
        email_norm_masked
        global_fb_id
        has_profile
        id
        is_blacklist
        is_new
        last_order_at
        marital_status
        name
        note
        occupation
        personal_id_code
        phone
        phone_hash
        phone_masked
        phone_norm
        phone_norm_hash
        phone_norm_masked
        province_code
        referrer
        sex
        sme_id
        status
        tax_code
        total_paid
        total_rating
        updated_at
        ward_code
      }
      success
      message
    }
  }
`;
