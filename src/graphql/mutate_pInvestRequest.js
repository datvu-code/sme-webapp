import gql from "graphql-tag";

export default gql`
	mutation pInvestRequest($order_ref_id: String!) {
		pInvestRequest(order_ref_id: $order_ref_id) {
			message
			success
		}
	}
`;
