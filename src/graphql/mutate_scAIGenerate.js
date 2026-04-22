import gql from "graphql-tag";

export default gql`
  mutation scAIGenerate($input_data: [AIGenerateInput], $type: String!) {
    scAIGenerate(type: $type, input_data: $input_data) {
      list_error {
        id_key
      }
      list_success {
        description_extend {
          field_type
          image_info {
            image_id
            image_url
            sme_url
          }
          text
        }
        description_generated
        error_message
        id_key
        title_generated
      }
      message
      success
    }
  }
`;
