import gql from 'graphql-tag';

export default gql`
mutation scUpdateMultiVariantMinPrice($variants: [ScUpdateMultiVariantMinPriceInput!]!) {
  scUpdateMultiVariantMinPrice(variants: $variants) {
    message
    success
  }
}
`;
