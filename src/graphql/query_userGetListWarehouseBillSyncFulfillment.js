import gql from 'graphql-tag';

export default gql`
query userGetListWarehouseBillSyncFulfillment(
    $type: String, 
    $store_id_in: [Int!], 
    $status: String, 
    $sme_warehouse_id_in: [Int!], 
    $sme_brand_id_in: [Int!], 
    $search_fields: [String!], 
    $search: String, 
    $protocol: Int, 
    $order_direction: String, 
    $order_by: String, 
    $offset: Int, 
    $limit: Int, 
    $push_status: Int, 
    $push_statuses: [Int]
    $time_field: String, 
    $time_gt: String, 
    $time_lt: String
) {
    userGetListWarehouseBillSyncFulfillment(
        time_field: $time_field, 
        time_gt: $time_gt, 
        time_lt: $time_lt, 
        push_status: $push_status,
        limit: $limit, 
        offset: $offset, 
        order_by: $order_by, 
        order_direction: $order_direction, 
        protocol: $protocol, 
        search: $search, 
        search_fields: $search_fields, 
        sme_brand_id_in: $sme_brand_id_in, 
        sme_warehouse_id_in: $sme_warehouse_id_in, 
        status: $status, 
        store_id_in: $store_id_in, 
        type: $type
        push_statuses: $push_statuses
    ) {
        message
        success
        data {
            code
            created_at
            created_by
            created_by_email
            id
            from_branch
            sync_at
            to_branch
            note
            order_code
            order_id
            protocol
            shipping_code
            sme_id
            sme_warehouse_id
            status
            type
            updated_at
            printed_date
            vat
            store_id
            sync_error_msg
            sync_status
            total_quantity
            total_quantity_plan
            total_variant
            related_warehouse_bill_id
            warehouse {
                id
                is_default
                name
                sme_id
            }
            sme_brand {
                id
                is_default
                name
                sme_id
            }
            bill_items {
                id
                price
                quantity
                quantity_plan
                sme_id
                product_id
                discount_value
                discount_type
            }
        }
    }
}

`;
