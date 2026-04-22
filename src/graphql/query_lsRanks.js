import gql from "graphql-tag";
export default gql`
query lsRanks {
  lsRanks {
    data {
      totalPages
      total
      pageSize
      page
      items {
        color
        logo
        memberCount
        minAccumulatedValue
        name
        id
        description
      }
    }
    success
    message
  }
}
`;
