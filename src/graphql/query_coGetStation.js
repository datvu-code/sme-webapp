import gql from "graphql-tag";

export default gql`
query coGetStation($system_code: String, $sender: LogisticAddress) {
  coGetStation(system_code: $system_code, sender: $sender) {
    address
    location_code
    location_id
    location_name
  }
}
`;