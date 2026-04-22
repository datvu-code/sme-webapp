import gql from "graphql-tag";

export default gql`
    mutation cfExportCoin(
        $time_from: String!,
        $time_to: String!,
        $transaction_type: [Int!]
        $store_id: [Int!]
        $is_old: Int
    ) {
        cfExportCoin(
            time_from: $time_from,
            time_to: $time_to,
            transaction_type: $transaction_type,
            store_id: $store_id
            is_old: $is_old
        ) {
            message
            success
            link_file_export
            detail_error
        }
    }
`;
