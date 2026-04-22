import gql from 'graphql-tag';

export default gql` 
query sme_catalog_product($limit: Int = 10, $offset: Int = 0, $where: sme_catalog_product_bool_exp = {}, $order_by: [sme_catalog_product_order_by!] = {id: asc}) {
  sme_catalog_product(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
    catalog_category_id
    id
    name
    name_seo
    slug
    sku
    stock_on_hand
    price
    video_url
    is_combo
    combo_items {
        combo_item{
          id
          sku
          product_id
        }
        quantity
      }
    sme_catalog_product_assets {
      asset_id
      asset_url
      catalog_product_id
      created_at
      id
      is_video
      position_show
    }
    sme_id
    status
    sme_catalog_product_variants {
      id
      name
      position_in_product
      price
      product_id
      sku
      sme_id
      status
      stock_allocated
      stock_on_hand
      track_inventory
      tree_level
      tree_parrent_id
      tree_status
      attributes {
        id
        product_attribute_value_id
        product_attribute_value_ref_index
        product_variant_id
      }
    }
    brand_id
    updated_at
    created_at
    description
    description_html
    description_short
    description_extend
  }
  sme_catalog_product_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}



`;
