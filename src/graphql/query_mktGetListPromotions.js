import gql from 'graphql-tag';

export default gql`
    query mktGetListPromotions($order_info: OrderInfoPromotion, $promotion_ids: [Int]) {
        mktGetListPromotions(order_info: $order_info, promotion_ids: $promotion_ids) {
            voucher_info {
                label
                type
                vouchers {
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
    }
`;
