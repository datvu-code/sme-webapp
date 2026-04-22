import gql from 'graphql-tag';

export default gql`
    query sme_purchase_orders($limit: Int!, $offset: Int!, $where: sme_purchase_orders_bool_exp = {}) {
        sme_purchase_orders(limit: $limit, offset: $offset, order_by: {created_at: desc}, where: $where) {
            warehouse_id
            updated_at
            supplier_id
            status
            state
            total_quantity
            total_quantity_plan
            sme_id
            protocol
            product_status_code
            note
            brand_id
            code
            created_at
            created_by
            canceled_by
            approved_by
            completed_by
            completed_at
            warehouse_bills {
                code
                type 
                related_warehouse_bill_id
                id
            }
            sme_purchase_order_items {
                quantity
                quantity_plan
            }
            sme_purchase_order_invoices {
                file_url
                id
                purchase_order_id
                uploaded_by
                file_name
                deleted_at
            }
            sme_purchase_order_items_aggregate {
                aggregate {
                    count
                }
            }
            discount_price
            estimate_arrival_at
            id
        }
        sme_purchase_orders_aggregate (where: $where) {
            aggregate {
                count
            }
        }
        
        op_connector_channels {
            code
            id
            logo_asset_id
            logo_asset_url
            name
        }
    }
`;
