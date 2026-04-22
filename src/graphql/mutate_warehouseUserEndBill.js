import gql from "graphql-tag";

export default gql`
	mutation warehouseUserEndBill($ids: [Int!]!) {
		warehouseUserEndBill(ids: $ids) {
			message
			success
			data {
				errors {
					code
					message
				}
			}
		}
	}
`;
