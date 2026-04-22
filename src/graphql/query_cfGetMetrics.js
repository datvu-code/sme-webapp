import gql from "graphql-tag";

export default gql`
	query cfGetMetrics {
		cfGetMetrics {
			message
			success
			data {
				code
				created_at
				description
				id
				label
				source
				status
				type
				updated_at
			}
		}
	}
`;
