import gql from "graphql-tag";

export default gql`
  mutation lsCreateRank($createRankInput: CreateRankInput!) {
    lsCreateRank(createRankInput: $createRankInput) {
      message
      success
      data {
        name
        minAccumulatedValue
        memberCount
        logo
        description
        id
        color
      }
    }
  }
`;
