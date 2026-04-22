import gql from "graphql-tag";

export default gql`
  mutation coImportDataManualOrder($file_url: String!, $person_in_charge: String) {
    coImportDataManualOrder(file_url: $file_url, person_in_charge: $person_in_charge) {
        message
        success
        tracking_id
    }
  }
`;
