import gql from 'graphql-tag';

export default gql`
  mutation lsUpdateLoyaltyProgram($id: Int!, $updateLoyaltyProgramInput: UpdateLoyaltyProgramInput!) {
    lsUpdateLoyaltyProgram(id: $id, updateLoyaltyProgramInput: $updateLoyaltyProgramInput) {
      success
      message
      data {
        id
      }
    }
  }
`;
