import gql from "graphql-tag";

export default gql`
query sfCheckSavePickupJob($pickup_id: Int) {
  sfCheckSavePickupJob(pickup_id: $pickup_id) {
    is_saved
    message
    success
  }
}
`;
