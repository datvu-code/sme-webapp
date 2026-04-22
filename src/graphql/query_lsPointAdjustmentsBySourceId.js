import gql from "graphql-tag";
// đã check
export default gql`
  query lsLoyaltyProgram($id: Int!) {
    lsLoyaltyProgram(id: $id) {
      data {
        name
        pointsFormula
      }
    }
  }
`;