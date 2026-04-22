import gql from "graphql-tag";

export default gql`
    query userListWarehouseBills(
        $create_time: string_condition
        $limit: Int
        $offset: Int
        $printed_date: int_condition
        $processed_at: string_condition
        $protocol: string_condition
        $search_text: String
        $search_type: String
        $sme_brand_id: int_condition
        $sme_warehouse_id: int_condition
        $state: int_condition
        $status: string_condition
        $store_id: int_condition
        $type: string_condition
        $is_purchase_order_completed: Boolean
    ) {
        userListWarehouseBills(
            limit: $limit
            offset: $offset
            create_time: $create_time
            printed_date: $printed_date
            processed_at: $processed_at
            protocol: $protocol
            search_text: $search_text
            search_type: $search_type
            sme_brand_id: $sme_brand_id
            sme_warehouse_id: $sme_warehouse_id
            state: $state
            status: $status
            store_id: $store_id
            type: $type
            is_purchase_order_completed: $is_purchase_order_completed
        ) {
            approved_by_name
            bill_items_count
            bill_items {
                discount_type
                discount_value
                id
                price
                product_id
                quantity
                quantity_plan
                variant_id
            }
            canceled_by_name
            code
            completed_by_name
            created_at
            created_by
            created_by_email
            created_by_name
            vat
            updated_at
            type
            total_quantity_plan
            total_quantity
            store_id
            status
            sme_warehouse_transfer_id
            sme_warehouse_id
            sme_purchase_order_id
            sme_id
            warehouse {
                id
                name
            }
            sme_brand {
                id
                name
            }
            shipping_code
            related_warehouse_bill_id
            protocol
            processed_at
            printed_date
            order_id
            order_code
            note
            id
            fee_items {
                id
                warehouse_bill_id
                value
                title
            }
        }
    }
`;
