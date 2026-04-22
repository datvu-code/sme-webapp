import gql from 'graphql-tag';

export default gql`
mutation mktSavePromotion($promotion_actions_items: [PromotionActionItemsInput], $promotion_conditions_items: [PromotionConditionItemsInput], $promotion_info: PromotionInfoInput) {
  mktSavePromotion(promotion_actions_items: $promotion_actions_items, promotion_conditions_items: $promotion_conditions_items, promotion_info: $promotion_info) {
    id
    message
    success
  }
}`;
