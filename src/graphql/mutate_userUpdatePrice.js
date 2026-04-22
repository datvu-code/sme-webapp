import gql from "graphql-tag";

export default gql`
	mutation userUpdatePrice($ids: [String!]!, $price: Int, $priceMinimum: Int) {
		userUpdatePrice(ids: $ids, price: $price, priceMinimum: $priceMinimum) {
			message
			success
		}
	}
`;
