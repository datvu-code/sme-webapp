import gql from "graphql-tag";

export default gql`
	query userGetListInventoryLocation(
		$brandId_in: [Int]
		$checklistId: Int
		$limit: Int!
		$offset: Int!
		$product_status: Int
		$search: String
		$searchFields: [String]
		$status_in: [Int]
		$stockActual_gt: Int
		$stockActual_gte: Int
		$stockActual_lt: Int
		$stockActual_lte: Int
		$warehouseId_in: [Int]
		$stockActual: Int
	) {
		userGetListInventoryLocation(
			limit: $limit
			offset: $offset
			brandId_in: $brandId_in
			checklistId: $checklistId
			product_status: $product_status
			searchFields: $searchFields
			status_in: $status_in
			stockActual_gt: $stockActual_gt
			stockActual_gte: $stockActual_gte
			stockActual_lt: $stockActual_lt
			stockActual_lte: $stockActual_lte
			stockActual: $stockActual
			warehouseId_in: $warehouseId_in
			search: $search
		) {
			total
			data {
				expired_at
				is_in_any_checklist_not_complete
				is_in_checklist
				product_id
				sme_id
				total_stock_actual
				total_stock_allocated
				total_stock_available
				variant_id
				variant {
					cost_price
					id
					is_combo
					name
					price
					product_id
					sku
					unit
					attributes {
						id
						product_variant_id
                        value {
                            id
                            name
                        }
					}
					assets {
						asset_id
						asset_url
						product_variant_id
					}
				}
				product {
					id
					is_combo
					name
					price
					sku
				}
			}
		}
	}
`;
