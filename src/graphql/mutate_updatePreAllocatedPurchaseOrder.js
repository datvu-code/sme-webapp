import gql from 'graphql-tag';

export default gql`
    mutation updatePreAllocatedPurchaseOrder($id: Int!, $items: [UpdatePreAllocatedPurchaseOrderItemInput!]!) {
        updatePreAllocatedPurchaseOrder(items: $items, id: $id) {
            message
            success
            errors {
                id
                message
            }
        }
    }

`;