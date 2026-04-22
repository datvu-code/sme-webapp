import gql from 'graphql-tag';

export default gql`
query sme_sub_users_by_pk($id: Int!) {
  sme_sub_users_by_pk(id: $id) {
    id
    name
    username
  }
}
`;
