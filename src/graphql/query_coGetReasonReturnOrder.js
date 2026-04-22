import gql from "graphql-tag";

export default gql`
  query coGetReasonReturnOrder($search: SearchReturnOrder) {
    coGetReasonReturnOrder(search: $search) {
      data {
        reason_text
      }
      message
      success
    }
  }
`;
