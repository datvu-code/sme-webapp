import gql from "graphql-tag";

export default gql`
    query warehouseInventoryTransactionCount($where: WarehouseInventoryTransactionWhere) {
        warehouseInventoryTransactionCount(where: $where) {
            data
            message
            success
        }
    }
`;
