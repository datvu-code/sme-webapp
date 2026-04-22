import gql from 'graphql-tag';

export default gql`    
query mktListWarningVariantPrice($connector_channel_code: String, $store_id: Int, $warning_variant_id: Int!) {
  mktListWarningVariantPrice(warning_variant_id: $warning_variant_id, connector_channel_code: $connector_channel_code, store_id: $store_id) {
    apply_campaign_price
    connector_channel_code
    created_at
    from_time
    id
    list_campaign_id
    list_campaign_name
    min_price
    sc_variant_id
    sme_id
    store_id
    to_time
    updated_at
    warning_variant_id
    warningVariantCampaigns {
      apply_campaign_price
      campaign {
        connector_channel_code
        name
        id
        object_type
        type
        source
        start_time
        status
        text_status
        end_time
      }
      discount_amount
      discounted_tooltip
      group_index
      price_input
      is_apply_max_price_in_group
    }
  }
}
`