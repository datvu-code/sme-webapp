import gql from "graphql-tag";

export default gql`
mutation insert_sme_product_brand_mapping($objects: [sme_product_brand_mapping_insert_input!]!) {
  insert_sme_product_brand_mapping(objects: $objects) {
    returning {
      brand_id
      product_id
    }
  }
}

`