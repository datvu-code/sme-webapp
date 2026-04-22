import gql from 'graphql-tag';

export default gql`
    mutation updateStatusPurchaseOrder($id: Int!, $status: String!) {
        updateStatusPurchaseOrder(id: $id, status: $status) {
            message
            success
        }
    }
`;
