import gql from "graphql-tag";

export default gql`
	mutation pToggleStatusBankAccount($id: Int!) {
		pToggleStatusBankAccount(id: $id) {
			message
			success
		}
	}
`;
