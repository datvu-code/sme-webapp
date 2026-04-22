import gql from 'graphql-tag';

export default gql`
    query cfCountListSettlementsOrder(
        $connector_channel_code: [String]
        $fulfillment_by: Int
        $is_old_order: Int
        $keyword: String
        $keyword_type: String
        $list_store_id: [Int]
        $payment_system: String
        $range_time: [Int]
        $settlement_abnormal: Int
        $settlement_abnormal_status: Int
        $settlement_payout_time_changed: Int
        $settlement_timeout: Int
        $sources: [String]
        $status: [String]
        $type_time: Int
        $object_type: Int
    ) {
        cfCountListSettlementsOrder(
            type_time: $type_time
            status: $status
            sources: $sources
            connector_channel_code: $connector_channel_code
            fulfillment_by: $fulfillment_by
            is_old_order: $is_old_order
            keyword: $keyword
            keyword_type: $keyword_type
            list_store_id: $list_store_id
            payment_system: $payment_system
            range_time: $range_time
            settlement_abnormal: $settlement_abnormal
            settlement_abnormal_status: $settlement_abnormal_status
            settlement_payout_time_changed: $settlement_payout_time_changed
            settlement_timeout: $settlement_timeout
            object_type: $object_type
        ) {
            message
            success
            total
        }
    }
`;
