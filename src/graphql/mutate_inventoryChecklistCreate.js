import gql from 'graphql-tag';

export default gql`
    mutation inventoryChecklistCreate($inventoryChecklistCreateInput: InventoryChecklistCreatePayloadInput!) {
        inventoryChecklistCreate(inventoryChecklistCreateInput: $inventoryChecklistCreateInput) {
            message
            success
            data {
                id
            }
        }
    }
`