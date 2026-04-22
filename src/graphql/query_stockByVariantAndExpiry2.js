import gql from 'graphql-tag';

export default gql`
    query stockByVariantAndExpiry($variantId: String, $warehouseId: Int, $isOrder: Boolean) {
        stockByVariantAndExpiry(
            variantId: $variantId
            warehouseId: $warehouseId
            isOrder: $isOrder
        ) {
            expired_at
            variant_id
            total_stock_available
        }
    }
`;
