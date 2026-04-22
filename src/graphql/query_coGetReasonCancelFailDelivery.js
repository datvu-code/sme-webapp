import gql from "graphql-tag";

export default gql`
  query coGetReasonCancelFailDelivery($search: SearchFailDeliveryOrder) {
    coGetReasonCancelFailDelivery(search: $search) {
      data {
        reason_text
      }
      message
      success
    }
  }
`;
