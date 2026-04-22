import gql from "graphql-tag";

export default gql`
    mutation inventoryChecklistCompleteFromManual(
        $stockInput: [StockInput]!
        $checkListId: Int!
    ) {
        inventoryChecklistCompleteFromManual(
            checkListId: $checkListId
            stockInput: $stockInput
        ) {
            data {
                error_items {
                    checklistCode
                    checklistId
                    message
                    sku
                    variantId
                }
            }
            message
            success
        }
    }
`;
