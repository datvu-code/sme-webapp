import gql from 'graphql-tag';

export default gql`
    mutation scUpdateWarehouseMapping($mappings: [ScWarehouseMappingInput]!, $store_id: Int!, $enable_map_multiple_wh: Int) {
        scUpdateWarehouseMapping(mappings: $mappings, store_id: $store_id, enable_map_multiple_wh: $enable_map_multiple_wh) {
            message
            success
        }
    }
`;