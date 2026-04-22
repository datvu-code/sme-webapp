import gql from 'graphql-tag';

export default gql`
    query scGetSmeProductByListId($list_ref_product_id: [String]) {
        scGetSmeProductByListId(list_ref_product_id: $list_ref_product_id) {
            id
            name
            sku
            ref_id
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
`;