import gql from "graphql-tag";

export default gql`
  query opFindWorkSpace($id: Int!) {
    opFindWorkSpace(id: $id) {
        id
        name
        description
        config
        is_default
        is_template
        created_at
        updated_at
    }
  }
`;
