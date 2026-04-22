import gql from "graphql-tag";

export default gql`
  mutation adsDeleteRuleAdjustment($id: Int!) {
    adsDeleteRuleAdjustment(id: $id) {
      message
      success
    }
  }
`;