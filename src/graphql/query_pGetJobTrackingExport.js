import gql from "graphql-tag";

export default gql`
	query pGetJobTrackingExport($export_type: String, $page: Int, $per_page: Int, $provider_code: String) {
		pGetJobTrackingExport(per_page: $per_page, export_type: $export_type, page: $page, provider_code: $provider_code) {
			message
			success
			total
			data {
				error_message
				bank_account_ids
				created_at
				export_type
				file_name
				id
				language
				link_file_export
				list_store
				status
				time_from
				time_to
				time_type
				total_record
			}
		}
	}
`;
