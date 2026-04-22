import gql from "graphql-tag";

export default gql`
	mutation cfUpdateCostPeriod(
		$code: String!
		$cost: Float!
		$cost_before_vat: Float!
		$cost_period_id: Int!
		$method: Int!
		$name: String!
		$percent_vat: Int!
		$time_from: String!
		$time_to: String!
		$stores: [Stores]
	) {
		cfUpdateCostPeriod(
			code: $code
			cost: $cost
			cost_before_vat: $cost_before_vat
			cost_period_id: $cost_period_id
			method: $method
			name: $name
			percent_vat: $percent_vat
			time_from: $time_from
			time_to: $time_to
			stores: $stores
		) {
			cost_period_id
			message
			success
		}
	}
`;
