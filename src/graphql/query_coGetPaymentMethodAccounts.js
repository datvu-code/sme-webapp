import gql from "graphql-tag";

export default gql`
	query coGetPaymentMethodAccounts {
		coGetPaymentMethodAccounts {
			bank_account_id
            bank_account_name
            bank_id
            bank_name
            label
            method_id
            method_name
            payment_account_method_id
            payment_account_number
            payment_method
            portal_code
            portal_id
            portal_name
            identifier
		}
	}
`;
