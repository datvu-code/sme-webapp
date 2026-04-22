import gql from "graphql-tag";

export default gql`
    mutation coImportProductGiftCampaign(
        $file_url: String!
        $item_type: String!
        $store_id: Int
    ) {
        coImportProductGiftCampaign(
            file_url: $file_url
            item_type: $item_type
            store_id: $store_id
        ) {
            list_error {
                message
                sku
            }
            list_pass {
                list_sc_variant_id
                list_sme_variant_id
                min_quantity
                sc_product_id
                sc_variant_id
                sc_variant_sku
                sme_product_id
                sme_variant_id
                sme_variant_sku
            }
            message
            success
            total
            total_error
            total_success
        }
    }
`;