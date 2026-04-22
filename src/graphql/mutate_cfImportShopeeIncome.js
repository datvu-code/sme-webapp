import gql from "graphql-tag";

export default gql`
    mutation cfImportShopeeIncome($file_url: String!, $store_id: Int!) {
        cfImportShopeeIncome(file_url: $file_url, store_id: $store_id) {
            import_history_id
            message
            success
        }
    } 
`