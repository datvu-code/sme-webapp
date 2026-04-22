import gql from "graphql-tag";

export default gql`
	mutation cfCreateCostPeriod(
		$code: String!
		$cost: Float!
		$cost_before_vat: Float!
		$method: Int!
		$name: String!
		$percent_vat: Int!
		$stores: [Stores]
		$time_from: String!
		$time_to: String!
	) {
		cfCreateCostPeriod(
			code: $code
			cost: $cost
			cost_before_vat: $cost_before_vat
			method: $method
			name: $name
			time_from: $time_from
			time_to: $time_to
			percent_vat: $percent_vat
			stores: $stores
		) {
			cost_period_id
			message
			success
		}
	}
`;
