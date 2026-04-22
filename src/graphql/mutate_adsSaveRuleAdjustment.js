import gql from "graphql-tag";

export default gql`
  mutation adsSaveRuleAdjustment(
    $rule_adjustment: AutoConfigRuleAdjustmentInput!
  ) {
    adsSaveRuleAdjustment(rule_adjustment: $rule_adjustment) {
      data {
        id
      }
      message
      success
    }
  }
`;
