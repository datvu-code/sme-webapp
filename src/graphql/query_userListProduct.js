import gql from 'graphql-tag';

export default gql`
    query userListProduct($userListProductInput: UserListProductInput!) {
        userListProduct(userListProductInput: $userListProductInput) {
            message
            success
            total
            data {
                brand_id
                catalog_category_id
                created_at
                description
                description_extend
                description_html
                description_short
                id
                is_combo
                name
                name_seo
                price
                sku
                slug
                sme_brand_id
                sme_id
                status
                stock_on_hand
                total_stock_on_hand
                total_variant
                updated_at
                video_url
                scProductMapping {
                    id
                    sc_product_id
                    sme_product_id
                    store_id
                }
                sme_catalog_product_assets {
                    asset_id
                    asset_url
                    catalog_product_id
                    created_at
                    id
                    is_video
                    position_show
                }
            }
        }
    }
`;
