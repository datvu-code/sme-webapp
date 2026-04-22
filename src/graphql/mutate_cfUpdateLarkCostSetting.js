import gql from "graphql-tag";

export default gql`
	mutation cfUpdateLarkCostSetting($is_load_cost_from_lark: Int!) {
		cfUpdateLarkCostSetting(is_load_cost_from_lark: $is_load_cost_from_lark) {
			is_load_cost_from_lark
			message
			success
		}
	}
`;
