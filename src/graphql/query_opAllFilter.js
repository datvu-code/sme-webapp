import gql from "graphql-tag";

export default gql`
	query OpAllFilter {
		opAllFilter {
			success
			message
			data {
				id
				position
				name
				code
				type
				source
				values
				created_at
				updated_at
			}
		}
	}
`;
