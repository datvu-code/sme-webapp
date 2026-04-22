import gql from 'graphql-tag';

export default gql`
    query userGetCountWarehouseBillSyncFulfillment(
        $time_lt: String
        $type: String
        $protocol: Int
        $search: String
        $search_fields: [String!]
        $sme_brand_id_in: [Int!]
        $sme_warehouse_id_in: [Int!]
        $status: String
        $store_id_in: [Int!]
        $time_field: String
        $time_gt: String
    ) {
        userGetCountWarehouseBillSyncFulfillment(
            type: $type
            time_lt: $time_lt
            protocol: $protocol
            search: $search
            search_fields: $search_fields
            sme_brand_id_in: $sme_brand_id_in
            sme_warehouse_id_in: $sme_warehouse_id_in
            status: $status
            store_id_in: $store_id_in
            time_field: $time_field
            time_gt: $time_gt
        ) {
            data {
                pushed_complete
                pushed_error
                pushed_not_yet
                total
            }
            message
            success
        }
    }
`;
