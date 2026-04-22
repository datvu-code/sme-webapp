import gql from "graphql-tag";

export default gql`
  mutation scExportLinkProductVariant(
    $connector_channel_code: String
    $filter_map_sme: Int
    $is_draft: Int
    $is_virtual: Int
    $list_ref_variant: [RefVariantArrInput]
    $out_of_stock: Int
    $page: Int
    $per_page: Int
    $product_status: Int
    $q: String
    $ref_id: String
    $ref_product_id: String
    $ref_variants: [String]
    $status: Int
    $store_id: Int
    $variant_ids: [Int]
  ) {
    scExportLinkProductVariant(
      connector_channel_code: $connector_channel_code
      filter_map_sme: $filter_map_sme
      is_draft: $is_draft
      is_virtual: $is_virtual
      list_ref_variant: $list_ref_variant
      out_of_stock: $out_of_stock
      page: $page
      per_page: $per_page
      product_status: $product_status
      q: $q
      ref_id: $ref_id
      ref_product_id: $ref_product_id
      ref_variants: $ref_variants
      status: $status
      store_id: $store_id
      variant_ids: $variant_ids
    ) {
      message
      success
      tracking_id
    }
  }
`;
