import gql from "graphql-tag";

export default gql`
	query pBankAccountMethod ($status: Int) {
		pBankAccountMethod (status: $status) {
			message
			success
			data {
				bank_account_id
				id
				method_id
				portal_id
				status
				updated_at
				portal {
					code
					id
					logo
					name
					status
				}
				method {
					code
					id
					name
					status
					type
				}
				bankAccount {
					account_name
					account_number
					bank_id
					id
					status
					type
					bank {
						code
						logo
						name
					}
				}
			}
		}
	}
`;
