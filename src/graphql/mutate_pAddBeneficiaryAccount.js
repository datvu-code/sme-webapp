import gql from "graphql-tag";

export default gql`
	mutation pAddBeneficiaryAccount($account_name: String!, $account_number: String!, $bank_code: String!, $bank_name: String!, $bank_short_name: String!, $bank_method_id: Int!, $provider_code: String!) {
		pAddBeneficiaryAccount(
			account_data: {
				account_name: $account_name
				account_number: $account_number
				bank_code: $bank_code
				bank_name: $bank_name
				bank_short_name: $bank_short_name
			}
			bank_method_id: $bank_method_id
			provider_code: $provider_code
		) {
			message
			success
		}
	}
`;
