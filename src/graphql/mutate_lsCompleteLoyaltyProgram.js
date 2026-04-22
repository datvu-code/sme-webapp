import gql from 'graphql-tag';

export default gql`
  mutation lsCompleteLoyaltyProgram($id: Int!) {
    lsCompleteLoyaltyProgram(id: $id) {
      success
      message
    }
  }
`;
