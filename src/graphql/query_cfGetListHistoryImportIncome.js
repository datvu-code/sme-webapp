import gql from "graphql-tag";

export default gql`
    query cfGetListHistoryImportIncome(
        $page: Int!
        $perPage: Int!
    ) {
        cfGetListHistoryImportIncome(
            page: $page
            per_page: $perPage
        ) {
            message
            success
            data {
                file_url
                from_date
                id
                import_date
                sme_id
                status
                store_id
                to_date
                total_error
                total_row
                total_success
                message
            }
            metadata {
                current_page
                last_page
                per_page
                total
            }
        }
    }
`;
