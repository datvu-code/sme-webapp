import gql from 'graphql-tag';

export default gql`
query query_sc_stores_basic ($context: String, $context_channel: String, $status: Int) {
  sc_stores (context: $context, status: $status) {
    apply_ai
    authorization_expired_at
    check_invoice
    connector_channel_code
    enable_map_multiple_wh
    enable_multi_warehouse
    id
    merge_stock
    name
    ref_shop_id
    sale_type
    sme_brand_id
    special_type
    status
  }
  op_connector_channels (context: $context_channel) {
    code
    id
    payment_system
    logo_asset_id
    logo_asset_url
    name
  }
}

`;
