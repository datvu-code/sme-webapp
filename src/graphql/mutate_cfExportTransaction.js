import gql from 'graphql-tag';

export default gql`
    mutation cfExportTransaction(
        $connector_channel_code: [String]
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
        $erp_provider_connected_ids: [Int]
        $erp_statuses: [Int!]
        $sale_document_origin_status: String
        $sub_transaction_type: String
        $transaction_document_type: Int
    ) {
        cfExportTransaction(
            transaction_type: $transaction_type
            connector_channel_code: $connector_channel_code
            from_date: $from_date
            is_old: $is_old
            key_type: $key_type
            keyword: $keyword
            list_store_id: $list_store_id
            time_type: $time_type
            to_date: $to_date
            transaction_adjust: $transaction_adjust
            has_order_id: $has_order_id
            erp_provider_connected_ids: $erp_provider_connected_ids
            erp_statuses: $erp_statuses
            sale_document_origin_status: $sale_document_origin_status
            sub_transaction_type: $sub_transaction_type
            transaction_document_type: $transaction_document_type
        ) {
            detail_error
            job_tracking_export
            message
            success
        }
    }
`;
