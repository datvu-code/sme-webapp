import gql from "graphql-tag";

export default gql`
  query scGetProductVariantByIds($ids: [Int]) {
    scGetProductVariantByIds(ids: $ids) {
      variants {
        id
        name
        sc_product_attributes_value
        sc_product_id
        product {
          id
          productVariantAttributes {
            id
            name
            sme_variant_attribute_id
            values
            ref_index
            sc_attribute_id
            position
          }
          productAssets {
            position
            sme_url
          }
          variantAttributeValues {
            sc_variant_attribute_id
            value
            id
            ref_index
            scVariantValueAssets {
              sme_url
            }
          }
        }
      }
    }
  }
`;
