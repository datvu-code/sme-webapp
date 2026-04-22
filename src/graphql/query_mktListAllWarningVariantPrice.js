import gql from 'graphql-tag';

export default gql`    
query mktListAllWarningVariantPrice($connector_channel_code: String = "", $page: Int = 1, $per_page: Int = 25, $search_keyword: String = "", $store_ids: [Int], $sorts: [SortField]) {
  mktWarningVariantPriceAggregate(connector_channel_code: $connector_channel_code, search_keyword: $search_keyword, store_ids: $store_ids) {
    count
  }
  mktListAllWarningVariantPrice(page: $page, per_page: $per_page, connector_channel_code: $connector_channel_code, search_keyword: $search_keyword, store_ids: $store_ids, sorts: $sorts) {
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
    warningVariant {
      name
      price
      sku
    }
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
      price_input
      is_apply_max_price_in_group
    }
  }
}
`