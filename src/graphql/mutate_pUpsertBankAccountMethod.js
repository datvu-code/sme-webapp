import gql from "graphql-tag";

export default gql`
	mutation pUpsertBankAccountMethod($bank_account_id: Int!, $method_id: Int!, $portal_id: Int!, $status: Int!) {
		pUpsertBankAccountMethod(bank_account_id: $bank_account_id, method_id: $method_id, portal_id: $portal_id, status: $status) {
			message
			success
		}
	}
`;
