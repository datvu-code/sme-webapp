import gql from 'graphql-tag';

export default gql`
mutation mktEndPromotion( $id: Int!) {
  mktEndPromotion(id: $id) {
    message
    success
  }
}
`;
