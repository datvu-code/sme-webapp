import gql from 'graphql-tag';

export default gql`
    query sme_catalog_product_variant(
        $where: sme_catalog_product_variant_bool_exp
        $order_by: [sme_catalog_product_variant_order_by!]
    ) {
        sme_catalog_product_variant(where: $where) {
            id
            name
            price
            price_minimum
            cost_price
            product_id
            sku
            sme_id
            status
            stock_on_hand
            product_status_id
            vat_rate
            variant_full_name
            variant_unit {
                id
            }
            is_combo
            combo_items {
                combo_item {
                    id
                    sku
                    product_id
                }
                quantity
            }
            sc_variant_linked_aggregate {
                aggregate {
                    count
                }
            }
            sc_variant_linked {
                id
            }
            attributes {
                id
                product_variant_id
                sme_catalog_product_attribute_value {
                    asset_code
                    id
                    name
                    product_attribute_custom_id
                    product_attribute_id
                    product_id
                    ref_index
                    assets {
                        asset_url
                        id
                        is_video
                    }
                }
            }
        }
    }
`;
