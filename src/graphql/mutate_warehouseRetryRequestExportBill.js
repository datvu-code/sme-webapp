import gql from "graphql-tag";

export default gql`
  mutation warehouseRetryRequestExportBill($id: Int!) {
  warehouseRetryRequestExportBill(id: $id) {
    message
    success
  }
}
`;
