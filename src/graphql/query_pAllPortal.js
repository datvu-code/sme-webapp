import gql from "graphql-tag";

export default gql`
	query pAllPortal {
		pAllPortal {
			message
			success
			data {
				updated_at
				status
				name
				methods {
					code
					created_at
					deleted_at
					name
					id
					status
					type
					updated_at
				}
				logo
				id
				created_at
				code
			}
		}
	}
`;
