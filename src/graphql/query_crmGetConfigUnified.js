import gql from "graphql-tag";
// đã check
export default gql`
 query crmGetConfigUnified {
    crmGetConfigUnified {
        created_at
        is_auto
        updated_at
    }
  }
`;
