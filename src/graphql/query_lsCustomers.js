import gql from "graphql-tag";

export default gql`
  query lsCustomers($searchInput: SearchLoyaltyCustomerUnifyInput) {
    lsCustomers(searchInput: $searchInput) {
      data {
        hasNextPage
        hasPreviousPage
        page
        pageSize
        total
        totalPages
        items {
          code
          name
          id
          phone
          activeAt
          status
          pointAvailable
          pointHoldEarn
          pointHoldRedeem
          pointTotal
          createdAt
          crmCustomerId
          totalPointEarn
          totalSpendingEarn
          currentRank {
          name
          logo
        }
        }
      }
      message
      success
    }
  }
`;
