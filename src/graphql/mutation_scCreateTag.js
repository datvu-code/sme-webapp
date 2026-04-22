import gql from 'graphql-tag';

export default gql`
mutation scCreateTag($name: String!) {
  scCreateTag(name: $name) {
    tag_id
    success
    message
  }
}
`;
