import gql from "graphql-tag";

export default gql`
	query pListContract($portal_id: Int, $search: String, $status: Int, $is_available: Boolean) {
		pListContract(is_available: $is_available, portal_id: $portal_id, search: $search, status: $status) {
			message
			success
			data {
				portal_id
				start_at
				status
			}
		}
	}
`;
