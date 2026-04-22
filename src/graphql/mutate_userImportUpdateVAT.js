import gql from "graphql-tag";

export default gql`
	mutation MyMutation($brandId: Int!, $url: String!) {
		userImportUpdateVAT(url: $url, brandId: $brandId) {
			message
			success
			total
			errors {
				error
				sku
			}
		}
	}
`;
