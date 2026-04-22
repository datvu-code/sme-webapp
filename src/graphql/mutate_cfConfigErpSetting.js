import gql from "graphql-tag";

export default gql`
	mutation cfConfigErpSetting(
		$apply_store_ids: [Int!], 
		$auto_export_time: [String], 
		$document_type: [Int], 
		$erp_system: String, 
		$is_auto: Int,
		$is_verified: Int, 
		$provider_connected_id: Int, 
		$start_sync_at: String
	) {
		cfConfigErpSetting(
			apply_store_ids: $apply_store_ids, 
			auto_export_time: $auto_export_time, 
			document_type: $document_type, 
			erp_system: $erp_system, 
			is_auto: $is_auto, 
			is_verified: $is_verified, 
			provider_connected_id: $provider_connected_id, 
			start_sync_at: $start_sync_at
		) {
			message
			success
		}
	}
`;

