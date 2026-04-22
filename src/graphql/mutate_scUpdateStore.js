import gql from 'graphql-tag';

export default gql`
    mutation scUpdateStore(
        $store_id: Int!, 
        $special_type: Int, 
        $is_product_link_auto: Int, 
        $merge_stock: Int, 
        $merge_price: Int, 
        $percent_sync_up: Int, 
        $is_custom_label: Int, 
        $product_type_in_label: Int,
        $sync_package_pending: Int,
        $label_note: String,
        $label_additional_infos: [String]
        $sme_brand_id: Int
        $check_invoice: Int
        ) {

        scUpdateStore(
            store_id: $store_id, 
            special_type: $special_type, 
            merge_stock: $merge_stock, 
            merge_price: $merge_price, 
            percent_sync_up: $percent_sync_up, 
            is_product_link_auto: $is_product_link_auto, 
            is_custom_label: $is_custom_label,
            sync_package_pending: $sync_package_pending
            product_type_in_label: $product_type_in_label 
            sme_brand_id: $sme_brand_id
            label_note: $label_note
            label_additional_infos: $label_additional_infos
            check_invoice: $check_invoice
            ) {
            success
            message
        }
    }
`;