import gql from "graphql-tag";

export default gql`
	query pGetTransactionDetail($transaction_id: Int!) {
		pGetTransactionDetail(transaction_id: $transaction_id) {
			message
			success
			data {
				account_name
				account_number
				amount
				bank_account_id
				bank_account_method_id
				bank_id
				code
				created_at
				last_sync_at
				message_error
				napas_response_error
				order_ref_id
				provider_code
				sme_id
				status
				store_id
				trans_date_time
				transaction_ref_id
                trans_date_time
				transfer_amount_verify
				bank {
					code
					created_at
					deleted_at
					id
					logo
					name
					short_name
					updated_at
				}
				transaction_sync_logs {
					amount
					id
					source
					status
					synced_at
					transaction_id
					trans_date_time
					ref_id
				}
			}
		}
	}
`;
