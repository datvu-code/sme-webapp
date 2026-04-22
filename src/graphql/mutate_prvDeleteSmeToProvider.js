import gql from "graphql-tag";

export default gql`
    mutation prvDeleteSmeToProvider($provider_connected_id: Int!) {
        prvDeleteSmeToProvider(provider_connected_id: $provider_connected_id) {
            message
            success
            provider_connected_id
        }
    }
`;
