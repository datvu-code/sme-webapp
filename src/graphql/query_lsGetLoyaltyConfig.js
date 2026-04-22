import gql from "graphql-tag";

export default gql`
  query lsGetLoyaltyConfig {
    lsGetLoyaltyConfig {
      message
      data {
        isActiveCustomer
        isActiveLoyalty
        isInitCustomer
        expiredAt
        isActiveEarnAll
        rankType
      }
      success
    }
  }
`;
