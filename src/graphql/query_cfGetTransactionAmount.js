import gql from "graphql-tag";

export default gql`
    query cfGetTransactionAmount($transaction_type: String!) {
        cfGetTransactionAmount(transaction_type: $transaction_type) {
            message
            success
            total_amount
        }
    }
`;
