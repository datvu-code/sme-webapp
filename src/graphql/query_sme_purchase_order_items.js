import gql from 'graphql-tag';

export default gql`
    query sme_purchase_order_items(
        $where: sme_purchase_order_items_bool_exp
        $limit: Int
        $offset: Int
    ) {
        sme_purchase_order_items(
            where: $where
            limit: $limit
            offset: $offset
        ) {
            quantity
            total_price
            vat 
            quantity_plan
            discount_price
            total_amount_after_vat
            price
            id
            variant_id
            product_id
            priority
            note
            variant {
                variant_full_name
                sku
                price
                sme_catalog_product_variant_assets {
                    asset_url
                }
                id
                sme_catalog_product {
                    id
                    name
                    unit
                }
                attributes {
                    id
                }
                name
                unit
                sku
            }
        }
        sme_purchase_order_items_aggregate(where: $where) {
            aggregate {
                count
            }
        }
    }
`;
