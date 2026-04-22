import gql from 'graphql-tag';

export default gql`
query sc_product($id: Int!) {
  sc_product(id: $id) {
    warranty_type
    warranty_policy
    warranty_period
    synced_up_at
    synced_down_at
    sync_status
    sum_stock_on_hand
    sync_error_message
    store_id
    store {
      merge_stock
      sme_brand_id
    }
    status
    platform_text_status
    sme_product_id
    sme_error_message
    sc_brand_id
    sc_category_id
    ref_url
    ref_logistic_channel_id
    ref_id
    ref_category_id
    ref_brand_name
    ref_brand_id
    special_type
    is_cod_open
    description_extend {
      field_type
      image_info {
        image_id
        image_url
        sme_url
      }
      text
    }
    scProductTag {
      id      
      sme_id
      tag_name
    }
    scProductFacetValues {
      facet_id
      facet_name
      facet_value
      sc_facet_value_id
      ref_facet_value_id
    }
    productVariants {
      asset_payload
      connector_channel_code
      id
      is_enable_link_inventory
      merge_price
      merge_stock
      name
      price
      price_minimum
      ref_id
      reverse_stock
      sc_product_attributes_value
      sellable_stock
      sku
      sme_product_variant_id
      status
      stock_allocated
      stock_on_hand
      variantAssets {
        id
        position
        sme_asset_id
        sme_url
        type
      }
      variantInventoris {
        id
        inventory_change
        sc_variant_id
        sc_warehouse_id
        stock_on_hand
        store_id
      }
    }
    productAttributeValues {
      id
      ref_id
      op_sc_product_attribute_id
      ref_product_attribute_name
      status
      value
      asset_payload
      sc_option_id
      input_type
      attribute_type
      unit
    }
    productAssets {
      id
      ref_id
      ref_url
      sc_product_id
      sme_asset_id
      sme_url
      type
      position
      origin_image_url
      template_image_url
      platform_message
      uploaded_at
      platform_processed_at
      type
      synced_up_at
    }
    package_width
    package_length
    package_weight
    package_height
    name
    is_valid_logistic
    id
    is_virtual
    connector_channel_code
    description
    description_html
    is_connected
    price
    video
    short_description
    sku
    stock_on_hand
    website_link
    variantAttributeValues {
      id
      sc_variant_attribute_id
      sme_variant_attribute_value_id
      value
      ref_index
      sc_option_id
      sc_attribute_group_id
      ref_attribute_group_id
      scVariantValueAssets {
        id
        ref_id
        ref_url
        sc_variant_attribute_value_id
        sme_asset_id
        sme_url
        type
      }
      position
    }
    productVariantAttributes {
      id
      name
      sme_variant_attribute_id
      values
      ref_index
      sc_attribute_id
      position
    }
  }
  sc_stores {
    connector_channel_code
    enable_multi_warehouse
    name
    id
    status
    special_type
    apply_ai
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
