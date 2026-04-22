import gql from 'graphql-tag';

export default gql`
    query stockByVariantAndExpiry($variantId: String, $warehouseId: Int) {
        stockByVariantAndExpiry(
            variantId: $variantId
            warehouseId: $warehouseId
        ) {
            expired_at
            variant_id
            total_stock_available
        }
    }
`;
