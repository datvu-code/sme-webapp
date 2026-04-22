import gql from 'graphql-tag';

export default gql`
    query scGetProductVariants($page: Int = 1, $per_page: Int = 200, $q: String = "", $store_id: Int = null, $order_by: OrderBy = null, $filter_map_sme: Int = null, $is_virtual: Int, $variant_ids: [Int], $ref_variants: [String], $is_draft: Int, $list_ref_variant: [RefVariantArrInput]) {
        scGetProductVariants(page: $page, per_page: $per_page, q: $q, store_id: $store_id, order_by: $order_by, filter_map_sme: $filter_map_sme, is_virtual: $is_virtual, variant_ids: $variant_ids, ref_variants: $ref_variants, is_draft: $is_draft, list_ref_variant: $list_ref_variant) {
            total
            variants {
                created_at
                id 
                name
                price
                ref_id
                ref_product_id
                reverse_stock
                sc_product_attributes_value 
                sc_product_id
                sellable_stock 
                sku
                sme_product_variant_id  
                stock_on_hand
                product { 
                    connector_channel_code
                    id 
                    is_virtual
                    name 
                    platform_text_status
                    package_height
                    package_length
                    package_weight
                    package_width
                    ref_id
                    status
                    store_id
                    sync_status
                    productAssets { 
                        position
                        sme_url
                    }
                    productVariantAttributes { 
                        id
                    }
                    variantAttributeValues {
                        scVariantValueAssets { 
                            id
                            sme_url
                        }
                        value
                        id 
                        position
                        sc_variant_attribute_id 
                        sme_variant_attribute_value_id
                        ref_index
                    }
                }
            }
        }
    }`;    