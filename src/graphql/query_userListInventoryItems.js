import gql from 'graphql-tag';

export default gql`
    query userListInventoryItems(
        $brand_ids: [Int]
        $is_product_status: Int
        $limit: Int
        $offset: Int
        $product_status_id: Int
        $searchText: String
        $sme_brand_id: Int
        $status: String
        $type: String
        $wareshouseId: Int
        $order_by: String
        $sort: String
        $catalog_category_id: Int
        $catalog_category_ids: [Int]
    ) {
        userListInventoryItems(
            brand_ids: $brand_ids
            is_product_status: $is_product_status
            limit: $limit
            offset: $offset
            product_status_id: $product_status_id
            searchText: $searchText
            sme_brand_id: $sme_brand_id
            type: $type
            wareshouseId: $wareshouseId
            status: $status
            sort: $sort
            order_by: $order_by
            catalog_category_id: $catalog_category_id
            catalog_category_ids: $catalog_category_ids
        ) {
            message
            success
            data {
                product_id
                sme_store_id
                stock_actual
                stock_allocated
                stock_available
                stock_preallocate
                stock_returning
                stock_reserve
                stock_shipping
                variant_id
            }
        }
    }
`;
