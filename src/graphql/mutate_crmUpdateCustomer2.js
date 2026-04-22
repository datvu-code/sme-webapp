import gql from 'graphql-tag';

export default gql`
    mutation crmUpdateCustomer($id: Int!, $addresses_info: AddressInfo) {
        crmUpdateCustomer(
            id: $id, 
            addresses_info: $addresses_info,           
        ) {
            message
            success            
            customer_address_upsert {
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
        }
    }
`