import gql from "graphql-tag";

export default gql`
	mutation userUpdateVariantNameByFile($smeBrandId: Int, $url: String!) {
		userUpdateVariantNameByFile(url: $url, smeBrandId: $smeBrandId) {
			message
			success
			total
			errors {
				index
				message
				name
				sku
			}
		}
	}
`;
