import gql from "graphql-tag";
export default gql`
  mutation lsUpdateRank($id: Int!, $updateRankInput: UpdateRankInput!) {
    lsUpdateRank(id: $id, updateRankInput: $updateRankInput) {
      success
      message
    }
  }
`;