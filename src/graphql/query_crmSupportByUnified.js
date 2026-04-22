import gql from "graphql-tag";

export default gql`
  query crmSupportByUnified($page: Int!, $per_page: Int, $unified_id: Int!) {
    crmSupportByUnified(page: $page, per_page: $per_page, unified_id: $unified_id) {
        data {
            content
            created_at
            id
            type
            updated_at
        }
        total
    }
  }
`;
