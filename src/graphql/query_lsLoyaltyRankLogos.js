import gql from "graphql-tag";
export default gql`
query lsLoyaltyRankLogos {
  lsLoyaltyRankLogos {
    success
    message
    data {
      createdAt
      id
      source
      updatedAt
      isDefault
    }
  }
}
`;