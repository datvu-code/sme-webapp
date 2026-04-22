import gql from "graphql-tag";
// đã check
export default gql`
  query lsOrderEstimate($input: OrderEstimateInput!) {
    lsOrderEstimate(input: $input) {
      data {
        message
        orderAmountEarn
        orderAmountRedeem
        earnEstimate {
          isHasEarnPrograms
          message
          totalPointsToEarn
          applicablePrograms {
            id
            name
            points
          }
        }
        redeemEstimate {
          conversionRate
          estimatedDiscount
          isHasRedeemPrograms
          maxRedeemPoints
          message
          minPriceOrder
          applicablePrograms {
            id
            name
          }
        }
      }
    }
  }
`;