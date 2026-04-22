import gql from 'graphql-tag';

export default gql`
mutation coCancelLogistic($source_id: Int!, $source_type: String!) {
  coCancelLogistic(source_id: $source_id, source_type: $source_type) {
        logistic_provider{
          id
          has_logistic
          logistics_status
        }
        message
        success
    }
}`
;