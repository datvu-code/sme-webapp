import gql from 'graphql-tag';

export default gql`
mutation scAddIgnoredVariantPushInventory($list_ignored_variant_id: [Int], $store_id: Int!) {
    scAddIgnoredVariantPushInventory(store_id: $store_id, list_ignored_variant_id: $list_ignored_variant_id) {
      message
      success
    }
  }
`;