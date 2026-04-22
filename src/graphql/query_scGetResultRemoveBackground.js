import gql from 'graphql-tag';

export default gql`    
query scGetResultRemoveBackground($ai_job_id: String!) {
  scGetResultRemoveBackground(ai_job_id: $ai_job_id) {
        list_fail {
          image_url
          product_id
          message
        }
        list_success {
          image_url
          product_id
          message
          image_id
        }
        message
        success
        total
        total_fail
        total_success
    }
  }
`;