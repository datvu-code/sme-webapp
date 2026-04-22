import gql from "graphql-tag";

export default gql`
    mutation crmExportCustomerUnified(
        $language: String
        $list_id: [Int]
        $search: SearchCustomerUnified
        $type: String!
    ) {
        crmExportCustomerUnified(
            language: $language
            list_id: $list_id
            search: $search
            type: $type
        ) {
                job_tracking_export_order
                message
                success
        }
    }
`;