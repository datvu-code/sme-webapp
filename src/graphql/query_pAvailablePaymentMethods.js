import gql from "graphql-tag";

export default gql`
	query pAvailablePaymentMethods($portal_code: String!) {
		pAvailablePaymentMethods(portal_code: $portal_code) {
			methods {
				id
				code
			}
		}
	}
`;
