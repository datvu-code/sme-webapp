import gql from "graphql-tag";

export default gql`
  query sme_catalog_product_variant(
    $limit: Int = 200
    $offset: Int = 0
    $where: sme_catalog_product_variant_bool_exp = {}
    $order_by: [sme_catalog_product_variant_order_by!] = {}
  ) {
    sme_catalog_product_variant(
      limit: $limit
      offset: $offset
      where: $where
      order_by: $order_by
    ) {
      id 
      is_combo 
      name 
      price 
      price_minimum
      sku 
      combo_items { 
        quantity 
        variant_id
        combo_variant_id 
        combo_item { 
          product_id 
          id 
          is_combo 
          name 
          sku 
          product_id 
          sme_catalog_product_variant_assets {
            asset_url
          }
          attributes {
            id
          }
          sme_catalog_product {
            id
            name
            is_expired_date
          }
        }
      }
      inventories { 
        sme_store_id       
        stock_available 
      }
      attributes { 
        id
      }
      sme_catalog_product { 
        name 
        id 
        is_expired_date
        sme_catalog_product_ship_package_infos { 
          size_width 
          size_length 
          size_height 
          weight 
        }
      }
      sme_catalog_product_variant_assets { 
        asset_url
      }
    }
  }
`;
