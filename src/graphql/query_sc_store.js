import gql from 'graphql-tag';

export default gql`
query sc_store($id: Int!, $skip: Boolean = false) {
  sc_store(id: $id) @skip(if: $skip) {
    connector_channel_code
    country_code
    sme_brand_id
    created_at
    is_cb
    is_custom_label
    id
    last_connected_at
    name
    label_note
    label_additional_infos
    payload
    ref_shop_id
    special_type
    company_name
    description
    email
    status
    updated_at
    sale_type
    product_type_in_label
    productSyncJobs {
      id
      st_sync_created_at
      st_sync_estimate_time
      st_sync_status
      st_sync_total_product
      st_sync_total_product_processed
      st_sync_type
    }
    activeProductSyncJob {
      id
      st_sync_created_at
      st_sync_estimate_time
      st_sync_status
      st_sync_total_product_processed
      st_sync_total_product
      st_sync_type
    }
    total_product
    total_product_loaded
    total_product_synced
    check_invoice
    fb_on_conversion
    fbStoreConversionConfig{
      id
      sme_id
      store_id
      fb_event_name
      order_status
    }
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
