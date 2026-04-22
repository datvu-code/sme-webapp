import gql from "graphql-tag";

export default gql`
	query warehouseInventoryTransactionList($limit: Int, $offset: Int, $order_by: WarehouseInventoryTransactionOrderBy, $where: WarehouseInventoryTransactionWhere) {
		warehouseInventoryTransactionList(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
			message
			success
			data {
				amount
				created_at
				id
				sme_id
				sme_warehouse_id
				type
				target
				action_name
				actor
				actor_ref
				actor_ref_code
				actor_type
				after
				before
				order_code
				order_tracking_number
				variant {
					id
					attributes {
						id
						sme_catalog_product_attribute_value {
							assets
							id
							name
						}
					}
					product_id
					is_combo
					combo_items {
						combo_item {
							name
							sku
						}
						combo_variant_id
						created_at
						quantity
						product_id
						variant_id
					}
					sme_catalog_product_variant_assets {
						asset_url
					}
					sku
					name
					sme_catalog_product {
						name
					}
					unit
				}
				warehouse {
					id
					is_default
					name
					sme_id
				}
				warehouseBill {
					logisticCode
					order_code
					shipping_code
				}
			}
		}
		warehouseInventoryTransactionCount(where: $where) {
			data
			message
			success
		}
	}
`;
