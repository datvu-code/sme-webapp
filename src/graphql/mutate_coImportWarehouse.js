import gql from "graphql-tag";

export default gql`
  mutation coImportWarehouse(
    $return_obj_id: Int!
    $import_note: String!
    $type_return: Int!
    $import_type: Int!
    $import_items: [ImportItemInput]

    $import_images: [String]
    $import_videos: [String]
    $received_videos: [String]
    $link_video: String
    $link_received_video: String
    $order_id: Int!
    $sme_id: Int!
    $sme_warehouse_id: Int!
  ) {
    coImportWarehouse(
      return_obj_id: $return_obj_id
      import_note: $import_note
      type_return: $type_return
      import_type: $import_type
      import_items: $import_items

      import_images: $import_images
      import_videos: $import_videos
      received_videos: $received_videos
      link_video: $link_video
      link_received_video: $link_received_video
      order_id: $order_id
      sme_id: $sme_id
      sme_warehouse_id: $sme_warehouse_id
    ) {
      success
      message
    }
  }
`;
