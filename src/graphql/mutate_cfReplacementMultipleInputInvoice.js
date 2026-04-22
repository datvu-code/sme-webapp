import gql from "graphql-tag";

export default gql`
	mutation cfReplacementMultipleInputInvoice($finance_order_ids: [ID!]!) {
		cfReplacementMultipleInputInvoice(finance_order_ids: $finance_order_ids) {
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
