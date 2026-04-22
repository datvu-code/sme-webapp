import gql from 'graphql-tag';

export default gql`
    query prvListProvider($connected: Int, $code: String, $list_category: [Int],$list_category_code: [String], $list_status: [Int], $name: String){
        prvListProvider(
            connected: $connected
            code: $code
            list_category: $list_category
            list_category_code: $list_category_code
            list_status: $list_status
            name: $name
        ) {
            data {
                auth_type
                id
                logistic_services {
                    code
                    label
                }
                name
                system_code
            }
            message
            total
        }
    }
`