import gql from 'graphql-tag';

export default gql`
    query prvListLogisticProviderShop($providers_connected_id: Int!) {
        prvListLogisticProviderShop(providers_connected_id: $providers_connected_id) {
            total
            message
            data{
                id
                shop_id
                sme_id
                name
                weight
                status
                providers_connected_id
                active_authorization_id
                updated_at
            }
        }
    }`