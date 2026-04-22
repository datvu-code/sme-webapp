import gql from "graphql-tag";

export default gql`
	mutation cfCreateMultipleInputInvoice($finance_order_ids: [ID!]!) {
		cfCreateMultipleInputInvoice(finance_order_ids: $finance_order_ids) {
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
