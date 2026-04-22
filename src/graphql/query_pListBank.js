import gql from "graphql-tag";

export default gql`
	query pListBank($search: String = "") {
		pListBank(search: $search) {
			message
			success
			data {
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
`;
