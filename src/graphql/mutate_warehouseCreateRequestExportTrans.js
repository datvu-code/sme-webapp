import gql from "graphql-tag";

export default gql`
    mutation warehouseCreateRequestExportTrans($warehouseCreateRequestExportTransInput: WarehouseCreateRequestExportTransInput!) {
        warehouseCreateRequestExportTrans(warehouseCreateRequestExportTransInput: $warehouseCreateRequestExportTransInput) {
            message
            success
        }
    }

`;
