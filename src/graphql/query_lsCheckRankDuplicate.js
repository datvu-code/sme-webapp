import gql from "graphql-tag";
export default gql`
  query lsCheckRankDuplicate($checkInput: CheckRankDuplicateInput!) {
    lsCheckRankDuplicate(checkInput: $checkInput) {
        data {
          isDuplicate
          message
        }
        success
        message
    }
}
`;
