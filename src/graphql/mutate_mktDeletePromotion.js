import gql from 'graphql-tag';

export default gql`
mutation mktDeletePromotion($id: Int!) {
  mktDeletePromotion(id: $id) {
    message
    success
  }
}
`;
