import gql from "graphql-tag";

export default gql`
	mutation replacementMultipleInvoice($list_id: [Int]) {
		replacementMultipleInvoice(list_id: $list_id) {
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
