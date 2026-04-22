import gql from 'graphql-tag';

export default gql`
query coGiftGetCampaignDetail($campaign_id: Int) {
    coGiftGetCampaignDetail(campaign_id: $campaign_id) {
      act_add_gift_type
      act_is_multiple
      act_same_reward
      act_type
      apply_type
      check_stock
      cond_by_item
      cond_connector_channel_code
      cond_end_date
      cond_max_price
      cond_min_price
      cond_start_date
      cond_store_id
      created_at
      id
      item_by_type
      listCondGiftItems {
        giftCampaignRewards {
          gift_campaign_id
          gift_cond_item_id
          id
          quantity
          sme_product_id
          sme_variant_id
          sme_variant_sku
        }
        gift_campaign_id
        id
        min_quantity
        sc_product_id
        sc_variant_id
        sc_variant_sku
        sme_product_id
        sme_variant_id
        sme_variant_sku
      }
      listGiftRewards {
        gift_campaign_id
        gift_cond_item_id
        id
        quantity
        sme_product_id
        sme_variant_id
        sme_variant_sku
      }
      name
      priority
      status
      updated_at
    }
  }
  `