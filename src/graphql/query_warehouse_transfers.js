import gql from "graphql-tag";

export default gql`
    query warehouse_transfers($where: warehouse_transfers_bool_exp, $limit: Int, $offset: Int) {
        warehouse_transfers(limit: $limit, offset: $offset, where: $where, order_by: {updated_at: desc}) {
            approved_by
            updated_at
            canceled_by
            transfer_at
            canceled_at
            total_variant
            total_quantity
            to_warehouse {
                name
            }
            status
            note
            product_status_code
            product_type
            id
            brand {
                name
            }
            from_warehouse {
                name
            }
            created_at
            code
            created_by
            warehouse_bills {
                code
                type
                id
                completed_by_name
                created_at
                processed_at
                updated_at
                total_quantity
                total_quantity_plan
            }
        }
        warehouse_transfers_aggregate(where: $where) {
            aggregate {
                count
            }
        }
    }
`;
