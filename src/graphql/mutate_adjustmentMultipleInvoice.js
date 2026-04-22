import gql from "graphql-tag";

export default gql`
	mutation adjustmentMultipleInvoice($list_id: [Int]) {
		adjustmentMultipleInvoice(list_id: $list_id) {
			message
			success
			total
			total_error
			errors {
				code
				finance_order_id
				message
			}
		}
	}
`;
