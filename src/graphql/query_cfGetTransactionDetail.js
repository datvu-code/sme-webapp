import gql from "graphql-tag";

export default gql`
	query cfGetTransactionDetail($transaction_id: Int!, $erp_system: String!) {
		cfGetTransactionDetail(transaction_id: $transaction_id, erp_system: $erp_system) {
			message
			settlement_transactions {
				amount
				id
				label
				object_type
				order_ref_id
				parent_id
				position
				settlement_id
				transaction_id
				type
				amis_type
				push_to_amis
			}
			success
			transaction {
				amount
				connector_channel_code
				created_at
				finance_code
				has_settlement_detail
				note
				id
				order_at
				order_ref_id
				ref_transaction_code
				ref_transaction_type
				store_id
				transaction_adjust
				transaction_time
				transaction_type
				updated_at
				ref_transaction_id
				erp_push_status_total
				erp_push_status_income
				erp_push_status_expense
				erp_push_type
			}
		}
	}
`;
