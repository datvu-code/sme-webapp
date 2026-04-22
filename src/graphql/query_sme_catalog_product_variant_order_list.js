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
      name 
      sku 
      is_combo 
      combo_items { 
        quantity        
        variant_id  
        combo_variant_id
        combo_item {  
          product_id  
          id
          sku 
        }
      }
      sme_catalog_product { 
        id  
        name 
      }
      attributes { 
        id
      }
      sme_catalog_product_variant_assets { 
        asset_url 
      }
    }
  }
`;
