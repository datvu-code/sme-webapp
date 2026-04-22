import gql from 'graphql-tag';

export default gql`
    query userGetByPkWarehouseBillSyncFulfillment(
        $id: Int!
        $provider_connected_id: Int!
    ) {
        userGetByPkWarehouseBillSyncFulfillment(
            id: $id
            provider_connected_id: $provider_connected_id
        ) {
            message
            success
            data {
                sync_status
                sync_error_msg
                to_branch
                from_branch
            }
        }
    }
`;
