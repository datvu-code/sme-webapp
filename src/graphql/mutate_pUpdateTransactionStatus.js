import gql from "graphql-tag";

export default gql`
	mutation pUpdateTransactionStatus($transaction_id: Int!, $status: Int) {
		pUpdateTransactionStatus(transaction_id: $transaction_id, status: $status) {
			message
			success
		}
	}
`;
