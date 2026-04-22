import gql from "graphql-tag";

export default gql`
  mutation coUpdateCancelOrderSmeReason(
    $order_id: Int!
    $sme_cancel_reason_note: String
    $sme_cancel_reason_type: Int!
    $sme_cancel_order_video_url: String
    $sme_cancel_order_additional_videos: String
  ) {
    coUpdateCancelOrderSmeReason(
      order_id: $order_id
      sme_cancel_reason_note: $sme_cancel_reason_note
      sme_cancel_reason_type: $sme_cancel_reason_type
      sme_cancel_order_video_url: $sme_cancel_order_video_url
      sme_cancel_order_additional_videos: $sme_cancel_order_additional_videos
    ) {
      success
      message
    }
  }
`;