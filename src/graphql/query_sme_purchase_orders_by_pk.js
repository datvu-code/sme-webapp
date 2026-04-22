import gql from 'graphql-tag';

export default gql`
    query sme_purchase_orders_by_pk($id: Int!) {
        sme_purchase_orders_by_pk(id: $id) {
            approved_by
            brand_id
            canceled_by
            code
            completed_by
            created_at
            created_by
            discount_price
            estimate_arrival_at
            id
            note
            product_status_code
            protocol
            warehouse_id
            updated_at
            total_subsidies_price
            total_quantity_plan
            total_quantity
            total_price
            total_amount_after_vat
            supplier_id
            status
            warehouse_bills {
                code
                id
            }
            sme_purchase_order_invoices {
                file_url
                id
                purchase_order_id
                uploaded_by
                file_name
                created_at
                deleted_at
            }
        }
    }
`;
