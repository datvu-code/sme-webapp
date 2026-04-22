import gql from "graphql-tag";

export default gql`
    mutation coSavePaymentTransaction($payment_transaction: InputPaymentTransaction!) {
        coSavePaymentTransaction(payment_transaction: $payment_transaction) {
            message
            success
        }
    }
`;