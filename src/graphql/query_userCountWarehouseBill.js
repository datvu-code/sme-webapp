import gql from "graphql-tag";

export default gql`
    query userCountWarehouseBill(
        $create_time: string_condition
        $printed_date: int_condition
        $processed_at: string_condition
        $protocol: string_condition
        $search_text: String
        $search_type: String
        $sme_brand_id: int_condition
        $sme_warehouse_id: int_condition
        $store_id: int_condition
        $type: string_condition
    ) {
        userCountWarehouseBill(
            create_time: $create_time
            printed_date: $printed_date
            processed_at: $processed_at
            protocol: $protocol
            search_text: $search_text
            search_type: $search_type
            sme_brand_id: $sme_brand_id
            sme_warehouse_id: $sme_warehouse_id
            store_id: $store_id
            type: $type
        ) {
            cancelled
            complete
            complete_with_state
            new
            waiting
            end
            purchase_order_complete
        }
    }
`;
