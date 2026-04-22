import gql from 'graphql-tag';

export default gql`
    mutation deletePurchaseOrder($ids: [Int!]!) {
        deletePurchaseOrder(ids: $ids) {
            message
            success
            errors {
                id
                message
            }
        }
    }
`;
