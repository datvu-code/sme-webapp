import gql from "graphql-tag";

export default gql`
    mutation createWarehouseTransfer($data: WarehouseTransferInput!) {
        createWarehouseTransfer(data: $data) {
            id
            message
            success
            errors {
                message
                variantId
                sku
            }
        }
    }
`;
