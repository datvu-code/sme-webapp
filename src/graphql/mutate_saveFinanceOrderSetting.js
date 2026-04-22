import gql from 'graphql-tag';

export default gql`
    mutation saveFinanceOrderSetting(
        $allow_order_status: [String],
        $is_create_order: Int!,
        $is_create_return: Int!,
        $order_code_type: String,
        $return_code_type: String,
        $return_when: [String],
        $is_update_product_gift: Int!
        $is_add_suffix_product_gift: Int!
        $is_add_text_suffix_product_gift: Int!
    ) {
        saveFinanceOrderSetting(allow_order_status: $allow_order_status,
            is_create_order: $is_create_order,
            is_create_return: $is_create_return,
            order_code_type: $order_code_type,
            return_code_type: $return_code_type,
            return_when: $return_when,
            is_update_product_gift: $is_update_product_gift,
            is_add_suffix_product_gift: $is_add_suffix_product_gift
            is_add_text_suffix_product_gift: $is_add_text_suffix_product_gift
        ) {
            message
            success
        }
    }
`;