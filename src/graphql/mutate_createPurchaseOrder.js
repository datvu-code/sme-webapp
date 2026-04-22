import gql from 'graphql-tag';

export default gql`
    mutation createPurchaseOrder($data: CreatePurchaseOrderInput!) {
        createPurchaseOrder(data: $data) {
            id
            message
            success
            totalRow
            errors {
                message
                sku
            }
        }
    }
`;
