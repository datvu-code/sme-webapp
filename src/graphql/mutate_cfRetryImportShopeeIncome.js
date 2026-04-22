import gql from "graphql-tag";

export default gql`
    mutation cfRetryImportShopeeIncome(
        $importHistoryId: Int!
        $storeId: Int!
    ) {
        cfRetryImportShopeeIncome(
            import_history_id: $importHistoryId
            store_id: $storeId
        ) {
            message
            success
        }
    }
`;
