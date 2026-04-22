import gql from "graphql-tag";

export default gql`
	mutation pUpdateBankAccount($id: Int!, $account_name: String, $account_number: String, $bank_id: Int, $type: Int) {
		pUpdateBankAccount(id: $id, account_number: $account_number, account_name: $account_name, type: $type, bank_id: $bank_id) {
			message
			success
		}
	}
`;
