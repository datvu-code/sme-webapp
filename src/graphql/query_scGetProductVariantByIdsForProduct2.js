import gql from 'graphql-tag';

export default gql`query scGetProductVariantByIds($ids: [Int]) {
  scGetProductVariantByIds(ids: $ids) {
    variants {
      id
      price
      price_minimum      
      name
      sc_product_id
      ref_id
      ref_product_id
      stock_on_hand
      reverse_stock
      sellable_stock
      sc_product_attributes_value      
      sku
      name
      product {
        connector_channel_code
        created_at
        updated_at
        id
        name
        ref_id
        sum_sellable_stock
        sku      
        platform_status
        ref_logistic_channel_id
        status
        store_id            
      }
    }
  }
}
`