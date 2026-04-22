import gql from "graphql-tag";

export default gql`
  query crmGetRatingsByUnified($per_page: Int!, $page: Int, $unified_id: Int!) {
    crmGetRatingsByUnified(per_page: $per_page, page: $page, unified_id: $unified_id) {
        data {
            comment
            comment_images
            comment_videos
            reply
            reply_time
            created_at
            crm_customer_id
            id
            rating
            rating_time
            ref_comment_id
            sc_product_id
            sc_product_image
            sc_product_name
            sc_variant_id
            sc_variant_name
            sme_id
            store_id
            updated_at
        }
        total
    }
  }
`;
