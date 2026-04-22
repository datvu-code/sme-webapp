import gql from 'graphql-tag';

export default gql`
    mutation triggerRetrySyncStatusInvoice($finance_order_id: Int!) {
        triggerRetrySyncStatusInvoice(finance_order_id: $finance_order_id) {
            message
            message_detail
            success
        }
    }
`;
