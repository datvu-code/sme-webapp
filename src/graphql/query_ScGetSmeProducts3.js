import gql from 'graphql-tag';

export default gql`
query ScGetSmeProducts($connector_channel_code: String = null, $prefix_name: String, $page: Int = 1, $per_page: Int = 10, $product_ids: [Int], $q: String = "", $sc_category_id: Int = null, $status: Int = null, $store_id: Int = null, $sync_status: Int = null, $order_by: OrderBy = null, $stock: Int = null, $filter_ref_id: Int = null, $filter_map_sme: Int = null, $is_draft: Int = null, $tag_name: String = "", $has_origin_img: Int = null, $is_virtual: Int, $frame_url: String, $not_apply_frame: Int = null) {
      ScGetSmeProducts(connector_channel_code: $connector_channel_code, prefix_name: $prefix_name, page: $page, per_page: $per_page, product_ids: $product_ids, q: $q, sc_category_id: $sc_category_id, status: $status, store_id: $store_id, sync_status: $sync_status, stock: $stock, filter_ref_id: $filter_ref_id, order_by: $order_by, filter_map_sme: $filter_map_sme, is_draft: $is_draft, tag_name: $tag_name, has_origin_img: $has_origin_img, is_virtual: $is_virtual, frame_url: $frame_url, not_apply_frame: $not_apply_frame) {
    total
    products {
      id
      name
      sku
      productAssets {
        type
        template_image_url
        sme_url
        ref_url
        position
      }
      productVariants {
        connector_channel_code
        id
        merge_price
        merge_stock
        name
        price
        price_minimum
        ref_id
        ref_product_id
        sc_product_attributes_value
        sc_product_id
        sellable_stock
        sku
        sme_product_variant_id
        status
        stock_allocated
        stock_on_hand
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
      stock_on_hand
    }
  }
}
`;
