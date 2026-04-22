import gql from 'graphql-tag';

export default gql`
mutation scDeleteIgnoredVariantPushInventory($sc_variant_id: Int!, $store_id: Int!) {
  scDeleteIgnoredVariantPushInventory(sc_variant_id: $sc_variant_id, store_id: $store_id) {
    message
    success
  }
}
`;