import gql from "graphql-tag";

export default gql`
	mutation cfSendFinanceOrderToERP(
		$erp_provider_connected_id: Int!
		$list_finance_order_id: [Int]!
	) {
		cfSendFinanceOrderToERP(
			erp_provider_connected_id: $erp_provider_connected_id
			list_finance_order_id: $list_finance_order_id
		) {
			message
			success
			errors {
				finance_order_id
				message
			}
		}
	}
`;
