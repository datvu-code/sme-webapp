import gql from "graphql-tag";

export default gql`
	query pListBankAccount($bank_id: Int, $search: String, $status: Int, $type: Int) {
		pListBankAccount(search: $search, bank_id: $bank_id, status: $status, type: $type) {
			message
			success
			data {
				account_name
				account_number
				bank_id
				created_at
				deleted_at
				id
				sme_id
				status
				type
				updated_at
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
			}
		}
	}
`;
