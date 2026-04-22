import gql from "graphql-tag";

export default gql`
  query lsLoyaltyProgram($id: Int!) {
    lsLoyaltyProgram(id: $id) {
      data {
        name
        isActive
        id
        effectiveUntil
        effectiveFrom
        channelIds
        pointsFormula {
          points
          description
          amount
          rankMultipliers {
            rankName
            rankId
            multiplier
          }
          type
        }
        isEnableRank
        programType
        ruleType
        smeId
        priority
        createdAt
        conditions
        status
        storeIds
        updatedAt
      }
      message
      success
    }
  }
`;
