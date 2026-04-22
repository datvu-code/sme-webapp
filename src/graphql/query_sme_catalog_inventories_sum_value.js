import gql from "graphql-tag";

export default gql`
	query inventorySumValuActual(
		$type: String
		$searchText: String
		$status: String
		$wareshouseId: Int
		$product_status_id: Int
		$is_product_status: Int
		$sme_brand_id: Int
		$catalog_category_ids: [Int]
	) {
		inventorySumValuActual(
			type: $type
			searchText: $searchText
			status: $status
			wareshouseId: $wareshouseId
			product_status_id: $product_status_id
			is_product_status: $is_product_status
			sme_brand_id: $sme_brand_id
			catalog_category_ids: $catalog_category_ids
		) {
			sum_price
			sum_stock
		}
	}
`;
