import gql from "graphql-tag";

export default gql`
	mutation inventoryChecklistItemDelete($checkListId: Int, $variantId: String) {
		inventoryChecklistItemDelete(checkListId: $checkListId, variantId: $variantId) {
			message
			success
		}
	}
`;
