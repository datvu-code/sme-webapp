import gql from "graphql-tag";

export default gql`
    query cfGetAggregateCoin(
        $time_from: String
        $time_to: String
        $is_old: Int
        $store_id: [Int!]
        $transaction_type: [Int!]
    ) {
        cfGetAggregateCoin(
            time_from: $time_from
            time_to: $time_to
            is_old: $is_old
            store_id: $store_id
            transaction_type: $transaction_type
        ) {
            success
            message
            data {
                total_coins_out
                total_coins_in
            }
        }
    }
`;
