import gql from 'graphql-tag';

export default gql`
    mutation crmCreateCustomer(
        $name: String!, 
        $address: String, 
        $connector_channel_code: String, 
        $province_code: String, 
        $district_code: String, 
        $email: String, 
        $phone: String, 
        $list_store_id: [Int],
        $ward_code: String, 
        $ref_customer_id: String, 
        $addresses_info: AddressInfo,
        $sex: Int,
        $birthday: String
        $is_new: Int
        ) {
        crmCreateCustomer(
            address: $address,
            addresses_info: $addresses_info,
            connector_channel_code: $connector_channel_code,
            district_code: $district_code,
            email: $email,
            list_store_id: $list_store_id,
            name: $name, 
            phone: $phone,
            province_code: $province_code,
            ref_customer_id: $ref_customer_id,
            ward_code: $ward_code,
            sex: $sex,
            birthday: $birthday,
            is_new: $is_new,
        ) {
            message
            success  
            customer {
                address
                birthday
                connector_channel_code
                count_order
                count_product  
                crmCustomerRecipientAddress {
                    address
                    created_at
                    district_code
                    district_name
                    id
                    name
                    phone
                    province_code
                    province_name
                    sc_recipient_address_id
                    ward_code
                    wards_name
                    is_new
                }
                # crmStore {}
                customer_code       
                district_code
                email
                id
                last_order_at
                name
                phone
                province_code
                ref_customer_id
                sc_customer_id
                seller_username
                sex
                sme_id
                total_paid
                total_rating            
                updated_at
                ward_code
                is_new
            }          
        }
    }
`