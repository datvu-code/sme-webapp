import gql from "graphql-tag";
export default gql`
mutation lsCreateLoyaltyRankLogo($createInput: CreateLoyaltyRankLogoInput!) {
  lsCreateLoyaltyRankLogo(createInput: $createInput) {
    success
    message
    data {
      id
      source
    }
  }
}
`;
