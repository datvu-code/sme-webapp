import gql from "graphql-tag";

export default gql`
    mutation cfImportShopeeCoin($file_url: String!, $store_id: Int!) {
        cfImportShopeeCoin(file_url: $file_url, store_id: $store_id) {
            message
            success
            import_history_id
        }
    }
`;
