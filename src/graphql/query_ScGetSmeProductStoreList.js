import gql from 'graphql-tag';

export default gql`
query ScGetSmeProducts($connector_channel_code: String = null, $prefix_name: String, $page: Int = 1, $per_page: Int = 10, $q: String = "", $sc_category_id: Int = null, $status: Int = null, $store_id: Int = null, $sync_status: Int = null, $order_by: OrderBy = null, $stock: Int = null, $filter_ref_id: Int = null, $filter_map_sme: Int = null, $is_draft: Int = null, $tag_name: String = "", $has_origin_img: Int = null, $is_virtual: Int, $frame_url: String, $not_apply_frame: Int = null, $search_params: ProductSearchParams = {}, $product_ids: [Int]) {
      ScGetSmeProducts(connector_channel_code: $connector_channel_code, prefix_name: $prefix_name, page: $page, per_page: $per_page, q: $q, sc_category_id: $sc_category_id, status: $status, store_id: $store_id, sync_status: $sync_status, stock: $stock, filter_ref_id: $filter_ref_id, order_by: $order_by, filter_map_sme: $filter_map_sme, is_draft: $is_draft, tag_name: $tag_name, has_origin_img: $has_origin_img, is_virtual: $is_virtual, frame_url: $frame_url, not_apply_frame: $not_apply_frame, search_params: $search_params, product_ids: $product_ids) {
    total
    products {
      connector_channel_code
      created_at
      description
      description_html
      description_extend {
        field_type
        image_info {
          image_id
          image_url
          sme_url
        }
        text
      }
      id
      merge_price
      merge_stock
      name
      package_height
      package_length
      package_weight
      package_width
      platform_status
      platform_text_status
      price
      ref_brand_id
      ref_brand_name
      ref_category_id
      ref_id
      ref_logistic_channel_id
      ref_url
      sc_brand_id
      sc_category_id
      short_description
      sku
      sme_product_id      
      special_type
      status
      store_id
      sum_sellable_stock
      sum_stock_on_hand
      sync_error_message
      sync_status
      updated_at
      warranty_period
      warranty_policy
      warranty_type
      productSeos {
        checked_at
        is_pass
        list_need_improve{
          reason
          rule
          suggestion
        }
        product_id
        type
      }
      store {
        sme_brand_id
        apply_ai
        special_type
      }
      productVariants {
        connector_channel_code
        id
        name
        price
        price_minimum
        ref_id
        sku
        sellable_stock
        stock_allocated
        stock_on_hand
        sc_product_attributes_value
        sme_product_variant_id
        status
        merge_price
        merge_stock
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
      }
      variantAttributeValues {
        id
        ref_index
        sme_variant_attribute_value_id
        sc_variant_attribute_id
        value
        scVariantValueAssets {
          id
          ref_id
          ref_url
          sc_variant_attribute_value_id
          sme_asset_id
          sme_url
          type
        }
      }
      scProductTag {
        id
        sme_id
        tag_name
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
      stock_on_hand
    }
  }
}


`;
