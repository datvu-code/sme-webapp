import gql from "graphql-tag";

export default gql`
	query cfGetIsCreateAllFinance {
		cfGetIsCreateAllFinance {
			is_create_all_finance
			message
			success
		}
	}
`;
