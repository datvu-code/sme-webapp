import gql from "graphql-tag";

export default gql`
    mutation updateStatusWarehouseTransfer($id: Int!, $status: String!) {
        updateStatusWarehouseTransfer(id: $id, status: $status) {
            message
            success
        }
    }
`;
