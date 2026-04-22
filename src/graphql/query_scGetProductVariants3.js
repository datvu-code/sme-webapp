import gql from 'graphql-tag';

export default gql`
    query scGetProductVariants($page: Int = 1, $per_page: Int = 200, $q: String = "", $store_id: Int = null, $order_by: OrderBy = null, $filter_map_sme: Int = null, $is_virtual: Int, $variant_ids: [Int],  $is_draft: Int) {
        scGetProductVariants(page: $page, per_page: $per_page, q: $q, store_id: $store_id, order_by: $order_by, filter_map_sme: $filter_map_sme, is_virtual: $is_virtual, variant_ids: $variant_ids, is_draft: $is_draft) {
            variants {
                id 
                sc_product_attributes_value 
                product { 
                    productAssets { 
                        position
                        sme_url
                    }
                    variantAttributeValues {
                        scVariantValueAssets { 
                            id
                            sme_url
                        }
                        id 
                        ref_index
                    }
                }
            }
        }
    }`;    