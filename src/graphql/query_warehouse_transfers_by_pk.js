import gql from "graphql-tag";

export default gql`
    query warehouse_transfers_by_pk($id: Int!) {
        warehouse_transfers_by_pk(id: $id) {
            approved_by
            brand {
                name
                id
            }
            code
            created_at
            created_by
            from_warehouse {
                name
                id
            }
            id
            to_warehouse {
                name
                id
            }
            items {
                variant_id
                quantity
                product_id
                note
                id
                expired_info
                created_at
                stock_available
                updated_at
                warehouse_transfer_id
            }
            total_quantity
            total_variant
            transfer_at
            updated_at
            note
            product_status_code
            product_type
            status
        }
    }
`;
