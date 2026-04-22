import gql from 'graphql-tag';

export default gql`
    query mktProcessPromotions($order_info: OrderInfoPromotion, $promotion_ids: [Int]) {
        mktProcessPromotions(order_info: $order_info, promotion_ids: $promotion_ids) {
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
`;
