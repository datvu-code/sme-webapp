import gql from "graphql-tag";

export default gql`
    mutation deleteWarehouseTransfer($ids: [Int!]!) {
        deleteWarehouseTransfer(ids: $ids) {
            message
            success
            errors {
                code
                message
            }
        }
    }
`;
