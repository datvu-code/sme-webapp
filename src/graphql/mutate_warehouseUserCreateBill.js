import gql from 'graphql-tag';

export default gql`
    mutation warehouseUserCreateBill($warehouseUserCreateBillInput: IsWarehouseBillUserCreateInput!) {
        warehouseUserCreateBill(warehouseUserCreateBillInput: $warehouseUserCreateBillInput) {
            message
            success
            data {
                id
                results{
                    index
                    message
                    sku
                }
                total
                totalSuccess
            }
        }
    }   
`