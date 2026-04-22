import gql from "graphql-tag";

export default gql`
    query inventoryItemLocationGroupByExpiredAtCount($where: SmeCatalogInventoryItemLocationWhere = {}) {
        inventoryItemLocationGroupByExpiredAtCount(where: $where) {
            data
            message
            success
        }
    }
`;
