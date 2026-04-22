import gql from "graphql-tag";

export default gql`
  mutation scImportPriceMinimumByUrl($url: String!, $store_id: Int, $variant_ids_check: [Int]) {
    scImportPriceMinimumByUrl(url: $url, store_id: $store_id, variant_ids_check: $variant_ids_check) {
      success
      message
      total
      total_fail
      total_success
      errors {
        model_id
        sku
        message
      }
    }
  }
`;
