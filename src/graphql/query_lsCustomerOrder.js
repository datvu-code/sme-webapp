import gql from "graphql-tag";
export default gql`
  query lsCustomerOrder($refCustomerId: String!, $unifyCustomerLoyaltyId: String) {
    lsCustomerOrder(
      refCustomerId: $refCustomerId
      unifyCustomerLoyaltyId: $unifyCustomerLoyaltyId
    ) {
      data {
        pointAvailable
      }
    }
  }
`;