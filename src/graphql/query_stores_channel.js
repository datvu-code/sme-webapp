import gql from 'graphql-tag';

export default gql`
query query_stores_channel($context: String) {
    sc_stores(context: $context) {
      authorization_expired_at
      check_invoice
      connector_channel_code
      country_code
      fb_business_id
      id
      last_connected_at
      last_disconnected_at
      name      
      payload
      ref_shop_id
      sme_brand_id
      status
      total_product
      total_product_loaded
      total_product_synced
    }
    op_connector_channels {
        code
        id
        logo_asset_id
        logo_asset_url
        name
    }
}

`;
