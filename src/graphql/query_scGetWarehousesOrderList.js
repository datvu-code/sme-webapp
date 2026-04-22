import gql from 'graphql-tag';

export default gql`
    query scGetWarehouses($store_id: Int) {
        scGetWarehouses(store_id: $store_id) {
            id 
            warehouse_name 
            warehouse_type 
        }
    }
`;