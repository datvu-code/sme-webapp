import gql from 'graphql-tag';

export default gql`
    mutation warehouseCreateRequestExportBill($warehouseCreateRequestExportBillInput: WarehouseCreateRequestExportBillInput!) {
        warehouseCreateRequestExportBill(warehouseCreateRequestExportBillInput: $warehouseCreateRequestExportBillInput) {
            data
            message
            success
        }
}
`