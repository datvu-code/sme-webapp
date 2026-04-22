import gql from "graphql-tag";

export default gql`
	query cfCostSetting {
		cfCostSetting {
			message
			success
			data {
				code
				name
			}
		}
	}
`;
