import gql from "graphql-tag";

export default gql`
  mutation crmSaveCustomer(
    $address: String
    $assigned_staff: String
    $birthday: String
    $connector_channel_code: String
    $district_code: String
    $email: String
    $global_fb_id: String
    $id: Int
    $is_blacklist: Int
    $is_new: Int
    $is_validate: Int
    $list_store_id: [Int]
    $marital_status: String
    $name: String!
    $note: String
    $personal_id_code: String
    $phone: String
    $province_code: String
    $ref_customer_id: String
    $seller_username: String
    $sex: Int
    $status: Int
    $tag: [CustomerTag]
    $tax_code: String
    $ward_code: String
  ) {
    crmSaveCustomer(
      address: $address
      assigned_staff: $assigned_staff
      birthday: $birthday
      connector_channel_code: $connector_channel_code
      district_code: $district_code
      email: $email
      global_fb_id: $global_fb_id
      id: $id
      is_blacklist: $is_blacklist
      is_new: $is_new
      is_validate: $is_validate
      list_store_id: $list_store_id
      marital_status: $marital_status
      name: $name
      note: $note
      personal_id_code: $personal_id_code
      phone: $phone
      province_code: $province_code
      ref_customer_id: $ref_customer_id
      seller_username: $seller_username
      sex: $sex
      status: $status
      tag: $tag
      tax_code: $tax_code
      ward_code: $ward_code
    ) {
      success
      message
      customer_unified {
        id
      }
    }
  }
`;
