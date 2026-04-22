import gql from "graphql-tag";

export default gql`
	mutation configInvoiceSetting($auto_apply_store_ids: [Int!], $date_type: String, $from_date: String, $is_auto: Int!, $order_status: String, $provider_connected_id: Int,$auto_export_time: [String], $is_verified: Boolean, $is_export_realtime: Int) {
		configInvoiceSetting(auto_apply_store_ids: $auto_apply_store_ids, date_type: $date_type, from_date: $from_date, is_auto: $is_auto, order_status: $order_status, provider_connected_id: $provider_connected_id, is_verified: $is_verified, auto_export_time: $auto_export_time, is_export_realtime: $is_export_realtime) {
			message
			success
		}
	}
`;
