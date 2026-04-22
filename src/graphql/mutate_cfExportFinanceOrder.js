import gql from "graphql-tag";

export default gql`
  mutation cfExportFinanceOrder(
    $erp_provider_connected_id: [Int], 
    $erp_status: [Int!],
    $invoice_status: Int,
    $is_old_order: Int,
    $list_store: [Int!]!,
    $template_id: Int,
    $time_from: Int,
    $time_to: Int,
    $time_type: String,
    $type: Int,
    $abnormal: Int,
    $refund: Int,
    $list_sme_warehouse_id: [Int],
    $list_source: [String],
    $order_type: Int,
    $export_type: Int,
    $verify_status: Int,
    $inv_input_ref_status: Int, 
    $inv_input_status: Int,
    $invoice_statuses: [Int],
    $inv_reference_type: Int,
    $inv_input_statuses: [Int],
    $inv_input_reference_type: Int,
    $is_return_partial: Int,
    $has_price: Int
    $invoice_status_return_orders: [String]
    $sale_document_origin_status: String
    $is_kol: Int
    $is_invoice_error: Int
  ) {
    cfExportFinanceOrder(
      has_price: $has_price,
      is_return_partial: $is_return_partial,
      erp_status: $erp_status, 
      erp_provider_connected_id: $erp_provider_connected_id,
      verify_status: $verify_status,
      is_old_order: $is_old_order,
      invoice_status: $invoice_status,
      list_store: $list_store,
      template_id: $template_id,
      time_from: $time_from,
      time_to: $time_to,
      time_type: $time_type,
      type: $type,
      abnormal: $abnormal,
      refund: $refund,
      list_sme_warehouse_id: $list_sme_warehouse_id,
      list_source: $list_source,
      order_type: $order_type,
      export_type: $export_type,
      inv_input_ref_status: $inv_input_ref_status, 
      inv_input_status: $inv_input_status,
      invoice_statuses: $invoice_statuses,
      inv_reference_type: $inv_reference_type,
      inv_input_statuses: $inv_input_statuses,
      inv_input_reference_type: $inv_input_reference_type
      invoice_status_return_orders: $invoice_status_return_orders
      sale_document_origin_status: $sale_document_origin_status
      is_kol: $is_kol
      is_invoice_error: $is_invoice_error
    ) {
        job_tracking_export
        message
        success
    }
  }
`;
