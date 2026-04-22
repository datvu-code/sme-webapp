import gql from "graphql-tag";

export default gql`
mutation coCreateLogistic( $source_id: Int!, $source_type: String!) {
  coCreateLogistic(source_id: $source_id, source_type: $source_type) {
    message
    success
  }
}
`;

