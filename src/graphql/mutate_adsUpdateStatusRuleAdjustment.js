import gql from "graphql-tag";

export default gql`
  mutation adsUpdateStatusRuleAdjustment($id: Int!, $status: Int!) {
    adsUpdateStatusRuleAdjustment(id: $id, status: $status) {
      message
      success
    }
  }
`;