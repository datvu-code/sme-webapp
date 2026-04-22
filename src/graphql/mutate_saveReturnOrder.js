import gql from 'graphql-tag';

export default gql`
    mutation saveReturnOrder($customer_info: ManualCustomer = {}, $return_order_info: ReturnOrderInput = {}, $return_order_items: [ReturnOrderItemInput] = [], $received_address: ManualRecipientAddress = {}, $need_approved: Int, $need_confirmed: Int, $logistic_provider: LogisticProviderInput) {
        saveReturnOrder(customer_info: $customer_info, return_order_info: $return_order_info, return_order_items: $return_order_items,  received_address: $received_address, need_approved: $need_approved, need_confirmed: $need_confirmed, logistic_provider: $logistic_provider) {
            message
            return_order_id
            success
        }
    }   
`