import gql from "graphql-tag";

export default gql`
  query crmGetTag($list_id: [Int]) {
    crmGetTag(list_id: $list_id) {
        created_at
        id
        sme_id
        title
        updated_at
    }
  }
`;
