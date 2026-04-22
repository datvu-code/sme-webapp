import gql from "graphql-tag";

export default gql`
	mutation cfSendFinanceOrderToCegid($list_finance_order_id: [Int]!) {
		cfSendFinanceOrderToCegid(list_finance_order_id: $list_finance_order_id) {
			message
			success
			errors {
				message
				finance_order_id
			}
		}
	}
`;
