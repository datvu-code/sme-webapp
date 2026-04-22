import gql from "graphql-tag";

export default gql`
	query opGetAlertsByGroup {
		opGetAlertsByGroup {
			type
			alertsByGroupByObjectType {
				object_type
				label
				alerts {
					id
					link
					message_error
					type
					case_studies {
						id
						name
						link
						type
					}
					op_guide_lines {
						id
						name
						link
						type
					}
				}
			}
		}
	}
`;