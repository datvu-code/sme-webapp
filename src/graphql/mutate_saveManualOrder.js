import gql from 'graphql-tag';

export default gql`
    mutation saveManualOrder($customer_info: ManualCustomer = {}, $order_info: ManualOrderInfo = {}, $order_items: [ManualOrderItem] = {}, $package_data: ManualPackage = {}, $received_address: ManualRecipientAddress = {}, $need_approved: Int, $source: String, $need_confirmed: Int, $promotions: [InputPromotionInfo], $payment_transactions: [InputPaymentTransaction]) {
        saveManualOrder(customer_info: $customer_info, order_info: $order_info, order_items: $order_items, package_data: $package_data, received_address: $received_address, need_approved: $need_approved, source: $source, need_confirmed: $need_confirmed, promotions: $promotions, payment_transactions: $payment_transactions) {
            message
            order_id
            success
            promotion_vouchers {
                apply_items {
                    discount_price
                    sc_variant_id
                    sme_product_variant_id
                }
                can_use
                code
                discount_price
                discount_value
                end_date
                id
                reason
                title
            }
        }
    }   
`