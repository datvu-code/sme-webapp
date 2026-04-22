import gql from "graphql-tag";
export default gql`
  query lsLoyaltyPrograms($searchInput: SearchLoyaltyProgramsInput) {
    lsLoyaltyPrograms(searchInput: $searchInput) {
      message
      success
      data {
        hasNextPage
        hasPreviousPage
        totalPages
        total
        pageSize
        page
        items {
          channelIds
          storeIds
          effectiveFrom
          createdAt
          effectiveUntil
          id
          isActive
          name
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
          redemptionCount
          ruleType
          status
          updatedAt
        }
      }
    }
  }
`;
