import gql from "graphql-tag";

export default gql`
    query cfGetTransaction(
        $connector_channel_code: [String]
        $erp_provider_connected_ids: [Int]
        $erp_statuses: [Int!]
        $from_date: String
        $is_old: Int
        $key_type: String
        $keyword: String
        $page: Int!
        $per_page: Int!
        $list_store_id: [Int]
        $time_type: String
        $to_date: String
        $transaction_type: String
        $transaction_adjust: Int
        $has_order_id: Int
        $sale_document_origin_status: String
        $sub_transaction_type: String
        $erp_push_type: Int
    ) {
        cfGetTransaction(
            page: $page
            per_page: $per_page
            connector_channel_code: $connector_channel_code
            erp_provider_connected_ids: $erp_provider_connected_ids
            erp_statuses: $erp_statuses
            from_date: $from_date
            is_old: $is_old
            key_type: $key_type
            keyword: $keyword
            list_store_id: $list_store_id
            time_type: $time_type
            to_date: $to_date
            transaction_type: $transaction_type
            transaction_adjust: $transaction_adjust
            has_order_id: $has_order_id
            sale_document_origin_status: $sale_document_origin_status
            sub_transaction_type: $sub_transaction_type
            erp_push_type: $erp_push_type
        ) {
            data {
                current_page
                data {
                    erp_histories {
                        document_type
                        body_request
                        branch_id
                        branch_info
                        created_at
                        erp_ref_id
                        error_message
                        erp_system
                        id
                        is_auto
                        last_send_at
                        last_sync_at
                        provider_connected_id
                        reference_id
                        response
                        status
                        updated_at
                    }
                    sub_transaction_type
                    has_settlement_detail
                    amount
                    connector_channel_code
                    created_at
                    finance_code
                    id
                    note
                    order_at
                    order_ref_id
                    ref_transaction_code
                    ref_transaction_type
                    store_id
                    transaction_time
                    transaction_type
                    updated_at
                    erp_push_status_expense
                    erp_push_status_income
                    erp_push_status_total
                    erp_push_type
                }
                per_page
                total
            }
            message
            success
            summary {
                total_amount
                total_record
                total_record_in
                total_record_out
            }
        }
    }
`;
