import gql from "graphql-tag";

export default gql`
    mutation crmSaveCustomerUnified(
    $action_by: String
    $address: String
    $assigned_staff: String
    $birthday: String
    $district_code: String
    $email: String
    $global_fb_id: String
    $id: Int
    $is_blacklist: Int
    $is_new: Int
    $list_merge_customer_id: [Int]
    $marital_status: String
    $name: String
    $note: String
    $personal_id_code: String
    $phone: String
    $province_code: String
    $sex: Int
    $status: Int
    $tag: [CustomerTag]
    $tax_code: String
    $ward_code: String
    ) {
        crmSaveCustomerUnified(
            action_by: $action_by
            address: $address
            assigned_staff: $assigned_staff
            birthday: $birthday
            district_code: $district_code
            email: $email
            global_fb_id: $global_fb_id
            id: $id
            is_blacklist: $is_blacklist
            is_new: $is_new
            list_merge_customer_id: $list_merge_customer_id
            marital_status: $marital_status
            name: $name
            note: $note
            personal_id_code: $personal_id_code
            phone: $phone
            province_code: $province_code
            sex: $sex
            status: $status
            tag: $tag
            tax_code: $tax_code
            ward_code: $ward_code
        ) {
            message
            success
            customer {
                id
            }
        }
    }
`;