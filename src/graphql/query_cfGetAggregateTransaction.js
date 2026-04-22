import gql from "graphql-tag";

export default gql`
	query cfGetAggregateTransaction($list_store_id: [Int], $is_old: Int) {
		cfGetAggregateTransaction(list_store_id: $list_store_id, is_old: $is_old) {
			message
			success
			total_amount_in
			total_amount_out
		}
	}
`;
