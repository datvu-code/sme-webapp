import gql from "graphql-tag";

export default gql`
  query sme_catalog_inventory_items($order_by: [sme_catalog_inventory_items_order_by!] = {updated_at: desc,variant_id: desc}, $checklistid: Int, $limit: Int, $offset: Int = 0,$where: sme_catalog_inventory_items_bool_exp ={} ) {
  sme_catalog_inventory_items(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
    variant {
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
  sme_catalog_inventory_items_aggregate(where: $where){
      aggregate {
        count
      }
	}
}
`;
