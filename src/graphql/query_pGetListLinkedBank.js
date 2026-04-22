import gql from "graphql-tag";

export default gql`
    query pGetListLinkedBank($provider_code: String!) {
        pGetListLinkedBank(provider_code: $provider_code) {
            message
            success
            data {
            account_name
            account_number
            bank {
                logo
                name
                short_name
            }
            bank_id
            id
            }
        }
    }
`;
