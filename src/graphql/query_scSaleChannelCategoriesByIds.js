import gql from 'graphql-tag';

export default gql`
query scSaleChannelCategoriesByIds($category_ids: [Int!]!) {
  scSaleChannelCategoriesByIds(category_ids: $category_ids) {
    display_name
    id
    name
    parent_id
    ref_id
  }
}
`;
