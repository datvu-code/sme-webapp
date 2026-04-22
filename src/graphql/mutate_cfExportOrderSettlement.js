import gql from "graphql-tag";

export default gql`
	mutation cfExportOrderSettlement(
		$is_old_order: Int
		$payment_system: String
		$list_store: [ScStoreDataInput!]!
		$settlement_abnormal: Int
		$time_from: Int
		$time_to: Int
		$type: Int
		$time_type: Int
		$template_id: Int
		$is_split_store_export: Int
	) {
		cfExportOrderSettlement(
			is_split_store_export: $is_split_store_export
			list_store: $list_store
			payment_system: $payment_system
			settlement_abnormal: $settlement_abnormal
			is_old_order: $is_old_order
			time_from: $time_from
			time_to: $time_to
			type: $type
			time_type: $time_type
			template_id: $template_id
		) {
			job_tracking_export
			message
			success
		}
	}
`;
