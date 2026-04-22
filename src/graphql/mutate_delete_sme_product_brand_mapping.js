import gql from "graphql-tag";

export default gql`
mutation delete_sme_product_brand_mapping($where: sme_product_brand_mapping_bool_exp!) {
  delete_sme_product_brand_mapping(where: $where) {
    returning {
      product_id
    }
  }
}

`