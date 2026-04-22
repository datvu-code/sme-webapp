import gql from 'graphql-tag';

export default gql`
    mutation warehouseUserAddBillItem(
        $id: Int!
        $items: [CreateBillItemInput!]!
    ) {
        warehouseUserAddBillItem(id: $id, items: $items) {
            message
            success
        }
    }
`;
