import gql from 'graphql-tag';

export default gql`
query op_catalog_product_attributes($ids: [Int]) {
    op_catalog_product_attributes(ids: $ids) {
      attribute_type
      category_id
      display_name
      has_asset
      id
      input_type
      is_mandatory
      name
      options {
        name
      }
    }
  }
  
`;
