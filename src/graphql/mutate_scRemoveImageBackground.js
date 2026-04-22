import gql from 'graphql-tag';

export default gql`    
mutation scRemoveImageBackground($list_product: [ProductImageInput], $align_frame_position:Int) {
      scRemoveImageBackground(list_product: $list_product, align_frame_position: $align_frame_position) {
        ai_job_id
        current_quota
        error_code
        message
        success
    }
  }
`;