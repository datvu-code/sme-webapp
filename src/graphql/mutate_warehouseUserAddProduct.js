import gql from 'graphql-tag';

export default gql`
    mutation warehouseUserAddProduct($billId: Int!, $variantIds: [String]) {
        warehouseUserAddProduct(variantIds: $variantIds, billId: $billId) {
            message
            success
        }
    }   
`