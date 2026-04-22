import gql from "graphql-tag";

export default gql`
  mutation lsRemoveRank($id: Int!) {
    lsRemoveRank(id: $id) {
      success
      message
    }
  }
`;
