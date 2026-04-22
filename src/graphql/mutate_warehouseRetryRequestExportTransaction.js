import gql from "graphql-tag";

export default gql`
    mutation warehouseRetryRequestExportTransaction($id: Int!) {
        warehouseRetryRequestExportTransaction(id: $id) {
            message
            success
        }
    }

`;
