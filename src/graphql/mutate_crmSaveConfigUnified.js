import gql from "graphql-tag";
// đã check
export default gql`
 mutation crmSaveConfigUnified($is_auto: Int!) {
    crmSaveConfigUnified(is_auto: $is_auto) {
        config {
            created_at
            is_auto
            updated_at
        }
        message
        success
    }
  }
`;
