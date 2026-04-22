import gql from 'graphql-tag';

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
            parent_variant_id
            stock_on_hand
            created_at
            name
            sku
            status
            is_combo
            cost_price
            price
            variant_full_name
            combo_items {
                quantity
                combo_variant_id
                combo_item {
                    product_id
                    id
                    name
                    unit
                    sku
                }
            }
            sme_catalog_product {
                id
                name
                sku
                is_combo
            }
            inventories {
                sme_store_id
                stock_actual
                stock_allocated
                stock_preallocate
                stock_reserve
                stock_shipping        
                stock_available
            }
            attributes {
                sme_catalog_product_attribute_value {
                    name
                    position
                }
            }
            sme_catalog_product_variant_assets {
                asset_url
            }
            unit
        }
    }
`;
