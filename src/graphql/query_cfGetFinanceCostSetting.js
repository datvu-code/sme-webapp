import gql from "graphql-tag";

export default gql`
	query cfGetFinanceCostSetting {
		cfGetFinanceCostSetting {
			is_load_cost_from_lark
			message
			success
		}
	}
`;
