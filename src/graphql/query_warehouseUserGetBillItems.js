import gql from 'graphql-tag';

export default gql`
    query warehouseUserGetBillItems(
        $id: Int!
        $limit: Int!
        $offset: Int!
        $states: [Int!]!
        $search: String 
        $search_fields: [String!]
        $scan_fields: [String!]
    ) {
        warehouseUserGetBillItems(
            id: $id
            limit: $limit
            offset: $offset
            states: $states
            search: $search
            search_fields: $search_fields
            scan_fields: $scan_fields
        ) {
            items {
                created_at
                discount_type
                discount_value
                expired_info {
                    expiredDate
                    lotSerial
                    manufactureDate
                }
                id
                is_include_stock_preallocate
                key_unique
                max_quantity
                note
                price
                product_id
                quantity
                quantity_plan
                variant_id
                warehouse_bill_id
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
            total_quantity_plan
        }
        warehouseUserCountBillItems(id: $id, search: $search, search_fields: $search_fields) {
            imported
            not_imported
            over_imported
            under_imported
            under_over_imported
            total
        }
    }
`;
