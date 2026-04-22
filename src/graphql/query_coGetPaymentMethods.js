import gql from "graphql-tag";

export default gql`
	query coGetPaymentMethods {
		coGetPaymentMethods {
            label
            method_id
            method_name
            payment_method
            portal_code
            portal_id
            portal_name
            identifier
		}
	}
`;
