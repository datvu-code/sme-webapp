import gql from "graphql-tag";

export default gql`
	mutation opDeleteDashboardWidget($id: ID!) {
		opDeleteDashboardWidget(id: $id) {
			message
			success
		}
	}
`;
