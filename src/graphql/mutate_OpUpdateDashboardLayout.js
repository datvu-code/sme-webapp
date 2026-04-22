import gql from "graphql-tag";

export default gql`
	mutation opUpdateDashboardLayout($inputs: [OpUpdateDashboardWidgetLayoutInput!]!) {
		opUpdateDashboardLayout(inputs: $inputs) {
			message
			success
		}
	}
`;
