import gql from 'graphql-tag';

export default gql`
    mutation prvSaveLogisticProviderShop($id: Int!, $providers_connected_id: Int!, $weight: Float, $status: Int) {
        prvSaveLogisticProviderShop(id: $id, providers_connected_id: $providers_connected_id, weight: $weight, status: $status) {
            message
            success            
        }
    }
`