import gql from "graphql-tag";

export default gql`
    mutation inventoryChecklistCompleteFromFile(
        $checkListId: Int!
        $urlFile: String!
    ) {
        inventoryChecklistCompleteFromFile(
            checkListId: $checkListId
            urlFile: $urlFile
        ) {
            data {
                results {
                    index
                    message
                    sku
                }
                total
                totalSuccess
            }
            message
            success
        }
    }
`;
