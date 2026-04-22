import gql from "graphql-tag";

export default gql`
	query inventoryItemLocationCount($where: SmeCatalogInventoryItemLocationWhere = {}) {
		inventoryItemLocationCount(where: $where) {
			data
			message
			success
		}
	}
`;
