import gql from "graphql-tag";

export default gql`
query scGetTags($name: String = "") {
  scGetTags(name: $name) {
    id
    name
  }
}
`;
