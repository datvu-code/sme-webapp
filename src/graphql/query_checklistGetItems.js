import gql from "graphql-tag";

export default gql`
	query checklistGetItems($id: Int, $limit: Int, $offset: Int, $search: String, $search_fields: [String], $states: [Int]) {
		checklistGetItems(id: $id, limit: $limit, offset: $offset, search: $search, search_fields: $search_fields, states: $states) {
			items {
				created_at
				error_message
				id
				expired_info {
					expiredDate
					lotSerial
					manufactureDate
				}
				note
				product_id
				sku
				sme_id
				sme_inventory_checklist_id
				status
				stock_actual
				stock_allocated
				stock_draft
				variant_id
			}
			product {
				id
				is_combo
				name
				price
				sku
			}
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
		}
	}
`;
