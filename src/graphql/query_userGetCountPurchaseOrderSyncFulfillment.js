import gql from 'graphql-tag';

export default gql`
    query userGetCountPurchaseOrderSyncFulfillment(
        $protocol: Int
        $type: String
        $time_lt: String
        $time_gt: String
        $time_field: String
        $status: String
        $sme_warehouse_id_in: [Int!]
        $sme_brand_id_in: [Int!]
        $search_fields: [String!]
        $search: String
    ) {
        userGetCountPurchaseOrderSyncFulfillment(
            protocol: $protocol
            search: $search
            search_fields: $search_fields
            sme_brand_id_in: $sme_brand_id_in
            sme_warehouse_id_in: $sme_warehouse_id_in
            status: $status
            time_field: $time_field
            time_gt: $time_gt
            time_lt: $time_lt
            type: $type
        ) {
            message
            success
            data {
                pushed_complete
                pushed_error
                pushed_not_yet
                total
            }
        }
    }
`;
