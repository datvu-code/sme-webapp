import gql from 'graphql-tag';

export default gql`
    query cfGetTransactionAmountFromList(
        $connector_channel_code: [String]
        $erp_provider_connected_ids: [Int]
        $erp_statuses: [Int!]
        $from_date: String
        $is_old: Int
        $key_type: String
        $keyword: String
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
        cfGetTransactionAmountFromList(
            connector_channel_code: $connector_channel_code
            erp_provider_connected_ids: $erp_provider_connected_ids
            erp_statuses: $erp_statuses
            from_date: $from_date
            has_order_id: $has_order_id
            is_old: $is_old
            key_type: $key_type
            keyword: $keyword
            list_store_id: $list_store_id
            sale_document_origin_status: $sale_document_origin_status
            time_type: $time_type
            to_date: $to_date
            transaction_adjust: $transaction_adjust
            transaction_type: $transaction_type
            sub_transaction_type: $sub_transaction_type
            erp_push_type: $erp_push_type
        ) {
            success
            message
            total_amount
        }
    }
`;
