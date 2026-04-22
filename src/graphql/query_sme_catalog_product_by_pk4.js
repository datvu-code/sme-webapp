import gql from 'graphql-tag';

export default gql`
query sme_catalog_product_by_pk($id: uuid!, $skip: Boolean = false) {
  sme_catalog_product_by_pk(id: $id) @skip(if: $skip) {
    id 
    name 
    slug
    sku 
    is_combo 
    combo_items { 
      quantity
      variant_id
      cost_allocate_ratio
      cost_ratio_value
      combo_item {
        id
        name
        sku
        inventories {
          stock_actual
          stock_available
          stock_reserve
          stock_preallocate
          sme_store_id
        }
        inventory {
          stock_actual
          stock_available
          stock_reserve
          stock_preallocate
          stock_allocated
          stock_shipping
          variant {
              cost_price
              price
          }
        }
        
        sme_catalog_product_variant_assets {
          asset_id
          asset_url
          id
        }
        attributes {
          id
        }
        sme_catalog_product {
          id
          name
        }
      }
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
  }
}




`;
