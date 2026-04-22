import gql from "graphql-tag";

export default gql`
	mutation previewInvoiceBeforePublish($finance_order_id: Int!, $inv_reference_type: Int) {
		previewInvoiceBeforePublish(finance_order_id: $finance_order_id, inv_reference_type: $inv_reference_type) {
			data
			message
			success
		}
	}
`;
