import gql from "graphql-tag";
// đã check
export default gql`
  query mktFindPromotion($id: Int!) {
    mktFindPromotion(id: $id) { 
      act_discount_percent
      act_discount_price
      act_discount_type
      act_max_discount_price
      act_type_apply
      act_fixed_gift
      act_same_reward
      act_is_multiple
      apply_mode
      max_of_gifts
      code
      color_status
      cond_connector_channel_codes
      cond_crm {
        key
        values
      }
      cond_crm_ids
      cond_crm_tags
      cond_min_order_amount
      cond_min_product_quantity
      cond_product_type
      cond_store_ids
      created_at
      display_mode
      end_date
      id
      name
      start_date
      text_status
      type
      updated_at
      promotionConditionsItems {
        cond_min_order_amount
        cond_min_product_quantity
        id
        min_required_quantity
        promotion_id
        sc_product_id
        sc_variant_id
        sme_product_id
        sme_product_variant_id
        promotionActionItems {
          id
          quantity
          promotion_id
          sc_product_id
          sc_variant_id
          sme_product_id
          sme_product_variant_id
          ref_product_id
          ref_variant_id
        }
      }
      promotionActionsItems {
        discount_percent
        discount_price
        id
        quantity
        ref_product_id
        ref_variant_id
        promotion_id
        sc_product_id
        sc_variant_id
        sme_product_id
        sme_product_variant_id

      }
    }        
  }
`;