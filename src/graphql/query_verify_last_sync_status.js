import gql from "graphql-tag";

export default gql`
    query verify_last_sync_status($source: [String!] , $store_id: [Int!], $verify_object: String ) {
        verify_last_sync_status(source: $source, store_id: $store_id, verify_object: $verify_object) {
            failed
            last_sync_at
            message
            success
        }
    }
`;
