import gql from "graphql-tag";

export default gql`
	mutation cfSendTransactionToERP(
		$erp_provider_connected_id: Int!
		$list_transaction_id: [Int!]!
		$transaction_document_type: Int
	) {
		cfSendTransactionToERP(
			erp_provider_connected_id: $erp_provider_connected_id
			list_transaction_id: $list_transaction_id
			transaction_document_type: $transaction_document_type
		) {
			success
			message
			errors {
				message
				transaction_id
			}
		}
	}
`;
