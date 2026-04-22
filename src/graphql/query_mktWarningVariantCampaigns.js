import gql from 'graphql-tag';

export default gql`    
query mktWarningVariantCampaigns($warning_variant_price_id: Int!) {
  mktWarningVariantCampaigns(warning_variant_price_id: $warning_variant_price_id) {
    apply_campaign_price
    created_at
    discount_amount
    discounted_tooltip
    id
    group_index
    price_input
    sc_variant_id
    sme_id
    store_id
    updated_at
    is_apply_max_price_in_group
    warningVariantPrice {
      apply_campaign_price
      from_time
      to_time
    }
    campaign {
        connector_channel_code
        end_time
        id
        name
        object_type
        source
        start_time
        status
        text_status
        type
        voucherCondition {
          discount_percent
          max_discount_amount
          seller_support_percent
          id
        }
      }
  }
}
`