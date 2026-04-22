import gql from "graphql-tag";

export default gql`
	mutation opUpsertDashboard($input: OpUpsertDashboardInput!) {
		opUpsertDashboard(input: $input) {
			message
			success
			data {
				id
			}
		}
	}
`;
