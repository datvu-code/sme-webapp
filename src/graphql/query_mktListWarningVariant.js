import gql from 'graphql-tag';

export default gql`    
query mktListWarningVariant($connector_channel_code: String = "", $page: Int = 1, $per_page: Int = 25, $search_keyword: String = "", $store_ids: [Int] = 10) {
  mktWarningVariantAggregate(search_keyword: $search_keyword, connector_channel_code: $connector_channel_code, store_ids: $store_ids) {
    count
  }
  mktListWarningVariant(page: $page, per_page: $per_page, connector_channel_code: $connector_channel_code, search_keyword: $search_keyword, store_ids: $store_ids) {
    connector_channel_code
    id
    min_apply_campaign_price
    min_price
    name
    price
    sc_variant_id
    sku
    sme_id
    store_id
    total_warning_price
    updated_at
  }
}
`