import gql from 'graphql-tag';

export default gql`
    query scGetSmeProductByListId($list_product_id: [Int]) {
        scGetSmeProductByListId(list_product_id: $list_product_id) {
            id
            productAssets {
                id
                origin_image_url
                position
                ref_id
                ref_url
                sc_product_id
                sme_asset_id
                sme_url
                template_image_url
                type
            }
        }
    }
`;