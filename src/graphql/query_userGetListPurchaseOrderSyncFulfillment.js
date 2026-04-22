import gql from 'graphql-tag';

export default gql`
    query userGetListPurchaseOrderSyncFulfillment(
        $limit: Int
        $offset: Int
        $order_by: String
        $order_direction: String
        $protocol: Int
        $push_status: Int
        $search: String
        $search_fields: [String!]
        $sme_brand_id_in: [Int!]
        $sme_warehouse_id_in: [Int!]
        $status: String
        $time_field: String
        $time_gt: String
        $time_lt: String
        $type: String
    ) {
        userGetListPurchaseOrderSyncFulfillment(
            limit: $limit
            offset: $offset
            order_by: $order_by
            order_direction: $order_direction
            protocol: $protocol
            push_status: $push_status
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
            success
            message
            data {
                brand_id
                approved_by {
                    email
                    id
                }
                canceled_by {
                    email
                    id
                }
                code
                completed_by {
                    id
                    email
                }
                created_at
                created_by {
                    email
                    id
                }
                protocol
                status
                id
                sync_at
                sync_error_msg
                provider_ref_code
                total_variant
                sync_status
                total_price
                total_quantity
                total_quantity_plan
                updated_at
                total_subsidies_price
                warehouse_id
                supplier_id
                note
                estimate_arrival_at
                discount_price
            }
        }
    }
`;
