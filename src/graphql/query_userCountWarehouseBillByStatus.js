import gql from "graphql-tag";

export default gql`
	query userCountWarehouseBillByStatus(
		$create_time: string_condition
		$printed_date: int_condition
		$processed_at: string_condition
		$protocol: string_condition
		$search_text: String
		$search_type: String
		$sme_brand_id: int_condition
		$sme_warehouse_id: int_condition
		$status: String!
		$store_id: int_condition
		$type: string_condition
	) {
		userCountWarehouseBillByStatus(
			status: $status
			create_time: $create_time
			printed_date: $printed_date
			processed_at: $processed_at
			protocol: $protocol
			search_text: $search_text
			search_type: $search_type
			sme_brand_id: $sme_brand_id
			sme_warehouse_id: $sme_warehouse_id
			store_id: $store_id
			type: $type
		) {
			count
		}
	}
`;
