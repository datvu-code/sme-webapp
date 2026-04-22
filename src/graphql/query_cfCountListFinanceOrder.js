import gql from 'graphql-tag';
export default gql`
    query cfCountListFinanceOrder(
        $abnormal: Int
        $connector_channel_code: [String]
        $cost_price: Int
        $from_date: String
        $invoice_lookup_id: String
        $invoice_status: Int
        $is_lower_cost_price: Int
        $is_old_order: Int
        $keyword: String
        $keyword_type: Int
        $list_sme_warehouse_id: [Int]
        $list_source: [String]
        $erp_status: [Int!]
        $erp_provider_connected_id: [Int]
        $object_type: Int
        $order_status: String
        $order_type: Int
        $payment_method: String
        $refund: Int
        $store_id: [Int]
        $time_type: String
        $to_date: String
        $verify_status: Int
        $warehouse_status: Int
        $has_vat: Int
        $inv_input_status: Int
        $inv_input_ref_status: Int
        $invoice_statuses: [Int]
        $inv_reference_type: Int
        $has_invoice: Int
        $inv_input_statuses: [Int]
        $inv_input_reference_type: Int
        $inv_input_reference_types: [Int]
		$is_return_partial: Int
        $has_price: Int
        $invoice_status_return_orders: [String]
        $sale_document_origin_status: String
		$is_kol: Int
		$is_invoice_error: Int
    ) {
        cfCountListFinanceOrder(
            has_price: $has_price
			is_return_partial: $is_return_partial
            has_vat: $has_vat
            abnormal: $abnormal
            connector_channel_code: $connector_channel_code
            cost_price: $cost_price
            from_date: $from_date
            invoice_lookup_id: $invoice_lookup_id
            invoice_status: $invoice_status
            invoice_statuses: $invoice_statuses
            inv_reference_type: $inv_reference_type
            is_lower_cost_price: $is_lower_cost_price
            is_old_order: $is_old_order
            keyword: $keyword
            keyword_type: $keyword_type
            list_sme_warehouse_id: $list_sme_warehouse_id
            list_source: $list_source
            object_type: $object_type
            order_status: $order_status
            payment_method: $payment_method
            order_type: $order_type
            refund: $refund
            store_id: $store_id
            time_type: $time_type
            to_date: $to_date
            verify_status: $verify_status
            warehouse_status: $warehouse_status
            inv_input_status: $inv_input_status
            inv_input_ref_status: $inv_input_ref_status
            has_invoice: $has_invoice
            inv_input_statuses: $inv_input_statuses
            inv_input_reference_type: $inv_input_reference_type
            inv_input_reference_types: $inv_input_reference_types
            erp_status: $erp_status, 
            erp_provider_connected_id: $erp_provider_connected_id
            invoice_status_return_orders: $invoice_status_return_orders
        	sale_document_origin_status: $sale_document_origin_status
            is_kol: $is_kol
            is_invoice_error: $is_invoice_error
        ) {
            total
            success
            message
        }
    }
`;
