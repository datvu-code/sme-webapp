import gql from "graphql-tag";

export default gql`
	query opAllDashboard {
		opAllDashboard {
			message
			success
			data {

				created_at
				description
				id
				is_public
				is_template
				name
				sme_id
				updated_at
				config
			}
		}
	}
`;
