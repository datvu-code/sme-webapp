import gql from "graphql-tag";

export default gql`
	mutation pCreateBankAccount($account_name: String!, $account_number: String!, $bank_id: Int!, $type: Int!) {
		pCreateBankAccount(account_name: $account_name, account_number: $account_number, bank_id: $bank_id, type: $type) {
			message
			success
		}
	}
`;
