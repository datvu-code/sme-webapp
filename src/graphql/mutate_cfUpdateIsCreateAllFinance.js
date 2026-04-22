import gql from "graphql-tag";

export default gql`
	mutation cfUpdateIsCreateAllFinance($is_create_all_finance: Int!) {
		cfUpdateIsCreateAllFinance(is_create_all_finance: $is_create_all_finance) {
			message
			success
		}
	}
`;
