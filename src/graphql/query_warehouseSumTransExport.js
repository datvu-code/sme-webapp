import gql from "graphql-tag";

export default gql`
    query warehouseSumTransExport($warehouseCreateRequestExportTransInput: WarehouseCreateRequestExportTransInput!) {
        warehouseSumTransExport(warehouseCreateRequestExportTransInput: $warehouseCreateRequestExportTransInput)
    }

`;
