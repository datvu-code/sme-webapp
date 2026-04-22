import gql from "graphql-tag";

export default gql`
    query getWarehouseTransferItems($id: Int!, $limit: Int!, $offset: Int!, $search: String, $search_fields: [String!]) {
        getWarehouseTransferItems(id: $id, limit: $limit, offset: $offset, search: $search, search_fields: $search_fields) {
            total
            warehouseTransferItems {
                items {
                    created_at
                    expired_info {
                        expiredDate
                        lotSerial
                        manufactureDate
                    }
                    id
                    note
                    product_id
                    quantity
                    variant_id
                    warehouse_transfer_id
                }
                product {
                    id
                    name
                    sku
                    is_combo
                }
                variant {
                    id
                    name
                    product_id
                    sku
                    unit
                    price
                    is_combo
                    assets {
                        asset_url
                    }
                    attributes {
                        id
                    }
                }
                total_quantity
            }
        }
    }
`;
