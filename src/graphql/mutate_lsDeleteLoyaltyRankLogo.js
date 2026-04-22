import gql from "graphql-tag";
export default gql`
mutation lsDeleteLoyaltyRankLogo($id: ID!) {
  lsDeleteLoyaltyRankLogo(id: $id) {
    success
    message
  }
}
`;