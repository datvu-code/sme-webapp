import gql from "graphql-tag";

export default gql`
	query pListTransaction(
		$provider_code: String
		$store_ids: [Int!]
		$time_type: String
		$time_from: String
		$time_to: String
		$bank_account_ids: [Int]
		$is_payment_missmatch: Int
		$key_type: String
		$key_search: String
		$status: [Int]
		$page: Int
		$per_page: Int
	) {
		pListTransaction(
			provider_code: $provider_code
			store_ids: $store_ids
			time_type: $time_type
			time_from: $time_from
			time_to: $time_to
			bank_account_ids: $bank_account_ids
			is_payment_missmatch: $is_payment_missmatch
			key_type: $key_type
			key_search: $key_search
			status: $status
			page: $page
			per_page: $per_page
		) {
			success
			message
			data {
				account_name
				account_number
				amount
				bank_account_id
				bank_account_method_id
				bank_id
				code
				created_at
				content
				id
				last_sync_at
				message_error
				napas_response_error
				order_ref_id
				provider_code
				status
				store_id
				trans_date_time
				transaction_ref_id
				service_ref_id
				transfer_amount
				transfer_amount_verify
				bank {
					code
					logo
					name
					id
				}
			}
			summary {
				total_paging
				total_amount
				total_transfer_amount
			}
		}
	}
`;
