import gql from "graphql-tag";

export default gql`
	query CfGetFinancePlatformDashboardTable($from_date: String!, $to_date: String!, $time_type: String!, $list_channel_code: [String]) {
		CfGetFinancePlatformDashboardTable(from_date: $from_date, to_date: $to_date, list_channel_code: $list_channel_code, time_type: $time_type) {
			cr {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			traffic {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			net_revenue {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			ads_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			affiliate_marketing_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			booking_koc_kol_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			booking_self_channel_expense {
				value
				group_channel {
					channel_code
					ratio
					value
					group_store {
						ratio
						store_id
						value
					}
				}
			}
			coin_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			commission_fee {
				value
				group_channel {
					channel_code
					ratio
					value
					group_store {
						ratio
						store_id
						value
					}
				}
			}
			corporate_management_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			cost_price_before_vat {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			damaged_goods_shipping_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			finacial_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			finance_income {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			fixed_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			gift_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			gross_profit {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			infrastructure_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			labor_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			livestream_koc_kol_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			livestream_self_channel_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			management_and_administration_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			marketing_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			marketing_solution_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			marketplace_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			material_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			net_profit {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			operating_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_cost {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_incurred_expenses {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_operating_expenses {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_profit {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			other_revenue {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			outsourcing_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			payment_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			promotion_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			revenue_return_before_vat {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			revenue_sell_before_vat {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			sales_discount {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			sample_koc_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			selling_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			service_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			shipping_discount_service_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			shipping_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			store_operation_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			total_accounting_profit_before_tax {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			warehouse_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			warehouse_fee_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			warehouse_labor_expense {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
			warehouse_rental_fee {
				value
				group_channel {
					channel_code
					group_store {
						ratio
						store_id
						value
					}
					ratio
					value
				}
			}
		}
	}
`;
