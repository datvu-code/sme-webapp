import gql from 'graphql-tag';

export default gql`
mutation insert_sme_brands_one($object: sme_brands_insert_input!) {
  insert_sme_brands_one(object: $object) {
    created_at
    id
    name
    sme_id
    updated_at
  }
}
`;