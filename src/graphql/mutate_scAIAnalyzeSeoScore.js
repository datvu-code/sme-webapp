import gql from "graphql-tag";

export default gql`
  mutation scAIAnalyzeSeoScore($input_data: [AIGenerateInput], $type: String!) {
    scAIAnalyzeSeoScore(type: $type, input_data: $input_data) {
      list_error {
        id_key
      }
      list_success {
        id_key
        failed_rules {
          reason
          rule
          suggestion
        }
        is_pass
        score
      }
      message
      success
    }
  }
`;
