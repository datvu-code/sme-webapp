import gql from "graphql-tag";
export default gql`
	query getListFinanceOrder(
		$connector_channel_code: [String]
		$erp_status: [Int!]
		$erp_provider_connected_id: [Int]
		$abnormal: Int
		$store_id: [Int]
		$order_type: Int
		$cost_price: Int
		$order_status: String
		$invoice_status: Int
		$from_date: String
		$keyword: String
		$is_old_order: Int
		$list_source: [String]
		$keyword_type: Int
		$object_type: Int
		$page: Int!
		$payment_method: String
		$is_lower_cost_price: Int
		$per_page: Int!
		$to_date: String
		$time_type: String
		$warehouse_status: Int
		$refund: Int
		$list_sme_warehouse_id: [Int]
		$verify_status: Int
		$has_vat: Int
		$inv_input_status: Int
		$inv_input_ref_status: Int
		$inv_reference_type: Int
		$invoice_statuses: [Int]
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
		getListFinanceOrder(
			has_price: $has_price
			is_return_partial: $is_return_partial
			has_vat: $has_vat
			abnormal: $abnormal
			list_sme_warehouse_id: $list_sme_warehouse_id
			connector_channel_code: $connector_channel_code
			cost_price: $cost_price
			order_status: $order_status
			invoice_status: $invoice_status
			invoice_statuses: $invoice_statuses
			store_id: $store_id
			from_date: $from_date
			is_old_order: $is_old_order
			keyword: $keyword
			list_source: $list_source
			keyword_type: $keyword_type
			object_type: $object_type
			payment_method: $payment_method
			is_lower_cost_price: $is_lower_cost_price
			per_page: $per_page
			time_type: $time_type
			to_date: $to_date
			warehouse_status: $warehouse_status
			page: $page
			refund: $refund
			order_type: $order_type
			verify_status: $verify_status
			inv_input_status: $inv_input_status
			inv_input_ref_status: $inv_input_ref_status
			inv_reference_type: $inv_reference_type
			has_invoice: $has_invoice
			inv_input_statuses: $inv_input_statuses
			inv_input_reference_type: $inv_input_reference_type
			inv_input_reference_types: $inv_input_reference_types
			erp_status: $erp_status
			erp_provider_connected_id: $erp_provider_connected_id
			invoice_status_return_orders: $invoice_status_return_orders
        	sale_document_origin_status: $sale_document_origin_status
			is_kol: $is_kol
			is_invoice_error: $is_invoice_error
		) {
			list_order {
			    customer {
        			username
				}
				customer_fullname
				customer_username
				invoice_status
				invc_exported
				code
				completed_at
				count_return_order
				order_ref_id
				connector_channel_code
				created_at
				currency_code
				verify_message
				verify_status
				symbol_code
				is_old_order
				financeOrderItem {
					parent_sme_variant_id
					id
					product_name
					quantity_purchased
					sc_variant_id
					is_gift
					sme_variant_id
					sme_variant_full_name
				}
				id
				invc_exported
				inv_request_cancel
				erpHistories {
					body_request
					branch_id
					branch_info
					created_at
					erp_ref_id
					error_message
					erp_system
					id
					last_sync_at
					last_send_at
					provider_connected_id
					reference_id
					response
					status
					updated_at
				}
				invoice {
					created_at
					inv_transaction_id
					doc_url
					finance_order_id
					inv_order_ref_id
					org_inv_no
					id
					inv_code
					inv_date
					inv_error
					inv_no
					inv_ref_id
					inv_ref_status
					inv_transaction_id
					inv_type
					status
					symbol_code
				}
				inputInvoice {
					created_at
					inv_transaction_id
					doc_url
					finance_order_id
					inv_order_ref_id
					id
					org_inv_no
					inv_code
					inv_date
					inv_error
					inv_no
					inv_ref_id
					inv_ref_status
					inv_type
					status
					symbol_code
				}
				inv_input_status
				object_type
				order_at
				original_price
				other_fee
				paid_price
				paid_shipping_fee
				payment_method
				platform_commission_fee
				platform_discount
				platform_service_fee
				refund
				ref_id
				ref_number
				ref_store_id
				reverse_request_time
				sc_object_id
				status
				store_id
				sum_cost_price
				seller_coin_cash_back
				seller_discount_amount
				seller_revenue
				seller_transaction_fee
				shipping_discount_platform_fee
				shipping_discount_seller_fee
				shipping_fee_discount_from_3pl
				shipping_original_fee
				sum_original_price
				total_discount
				voucher_platform_amount
				voucher_seller_amount
				wh_exported_at
				wh_imported_at
				wh_status
				sum_discount
				sum_paid_price
				updated_at
			}
			total_for_paging
			total_paid_price
		}
	}
`;
