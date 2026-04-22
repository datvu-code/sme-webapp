import gql from "graphql-tag";

export default gql`
	query inventoryItemLocationGroupByExpiredAtList($order_by: SmeCatalogInventoryItemLocationOrderBy = {}, $where: SmeCatalogInventoryItemLocationWhere = {}, $limit: Int, $offset: Int) {
		inventoryItemLocationGroupByExpiredAtList(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
			message
			success
			data {
				product_id
				created_at
				empty_at
				expired_at
				expired_warning_at
				id
				inbound_at
				location_code
				location_id
				location_type
				lot_number
				stock_actual
				manufacture_at
				variant {
					id
					attributes {
						id
						sme_catalog_product_attribute_value {
							name
						}
					}
					sme_catalog_product {
						name
					}
					sme_catalog_product_variant_assets {
						asset_url
					}
                    name
                    sku
				}
				stop_sale_at
				warehouse {
					id
					name
				}
			}
		}
		inventoryItemLocationGroupByExpiredAtCount(where: $where) {
			data
			message
			success
		}
	}
`;
