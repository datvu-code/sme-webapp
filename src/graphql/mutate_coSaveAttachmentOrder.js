import gql from 'graphql-tag';

export default gql`
mutation coSaveAttachmentOrder($order_id: Int!, $attachments: [ManualAttachmentInput]) {
  coSaveAttachmentOrder(order_id: $order_id, attachments: $attachments) {
    message
    success
  }
}

`;
