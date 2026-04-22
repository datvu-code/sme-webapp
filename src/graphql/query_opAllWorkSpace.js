import gql from "graphql-tag";

export default gql`
    query opAllWorkSpace ($is_template: Boolean, $q: String, $user_id: String) {
        opAllWorkSpace (is_template: $is_template, q: $q, user_id: $user_id) {
            message
            success
            data {
                config
                created_at
                description
                id
                is_default
                is_template
                name
                sme_id
                updated_at
                user_id
            }
        }
    }
`