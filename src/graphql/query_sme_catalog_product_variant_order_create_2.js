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
      combo_items { 
        quantity 
        variant_id
        combo_item { 
          product_id 
          sku 
          sme_catalog_product {
            id
          }
        }
      }
      sme_catalog_product_variant_assets { 
        asset_url
      }
    }
  }
`;
