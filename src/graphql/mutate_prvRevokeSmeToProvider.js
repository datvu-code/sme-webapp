import gql from "graphql-tag";

export default gql`
    mutation prvRevokeSmeToProvider($provider_connected_id: Int!) {
        prvRevokeSmeToProvider(provider_connected_id: $provider_connected_id) {
            success
            provider_connected_id
            message
        }
    }
`;
