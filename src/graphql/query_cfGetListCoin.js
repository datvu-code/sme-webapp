import gql from "graphql-tag";

export default gql`
    query cfGetListCoin(
        $time_from: String!,
        $time_to: String!,
        $is_old: Int,
        $page: Int!,
        $per_page: Int!,
        $store_id: [Int!],
        $transaction_type: [Int!]
    ) {
        cfGetListCoin(
            time_from: $time_from,
            time_to: $time_to,
            is_old: $is_old,
            page: $page,
            per_page: $per_page,
            store_id: $store_id,
            transaction_type: $transaction_type
        ) {
            success
            message
            metadata {
                total
                per_page
                last_page
                current_page
            }
            data {
                type
                transaction_type
                transaction_time
                store_id
                sme_id
                id
                description
                coins
            }
        }
    }
`;