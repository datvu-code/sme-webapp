import gql from "graphql-tag";
export default gql`
mutation lsUpdateLoyaltyConfig($updateLoyaltyConfigInput: UpdateLoyaltyConfigInput!) {
  lsUpdateLoyaltyConfig(updateLoyaltyConfigInput: $updateLoyaltyConfigInput) {
    success
    message
    code
    data {
      isInitCustomer
      isActiveLoyalty
      isActiveCustomer
      expiredAt
      isActiveEarnAll
      rankType
    }
  }
}
`;