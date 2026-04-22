import gql from "graphql-tag";

export default gql`
	mutation opDeleteDashboard($id: ID!) {
		opDeleteDashboard(id: $id) {
			message
			success
		}
	}
`;
