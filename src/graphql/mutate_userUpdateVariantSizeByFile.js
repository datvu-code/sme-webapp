import gql from "graphql-tag";

export default gql`
	mutation MyMutation($url: String!, $smeBrandId: Int) {
		userUpdateVariantSizeByFile(url: $url, smeBrandId: $smeBrandId) {
			message
			success
			total
			errors {
				index
				message
				size
				sku
			}
		}
	}
`;
