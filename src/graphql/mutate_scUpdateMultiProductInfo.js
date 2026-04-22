import gql from 'graphql-tag';

export default gql`
mutation scUpdateMultiProductInfo($is_sync: Int, $products: [UpdateMultiProductInfoInput!]!) {
  scUpdateMultiProductInfo(is_sync: $is_sync, products: $products) {
    message
    success
    product_errors {
      error_message
      product_id
    }
  }
}
`;
