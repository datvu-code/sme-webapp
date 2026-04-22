import gql from "graphql-tag";

export default gql`
	mutation cfTriggerRetrySyncStatusInputInvoice($finance_order_id: ID!) {
		cfTriggerRetrySyncStatusInputInvoice(finance_order_id: $finance_order_id) {
			message
			message_detail
			success
		}
	}
`;
