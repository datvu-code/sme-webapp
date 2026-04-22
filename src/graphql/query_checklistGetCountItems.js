import gql from "graphql-tag";

export default gql`
	query checklistGetCountItems($search_fields: [String], $search: String, $id: Int) {
		checklistGetCountItems(id: $id, search: $search, search_fields: $search_fields) {
			matched
			notChecked
			total
			unmatched
		}
	}
`;
