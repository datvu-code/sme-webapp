import gql from "graphql-tag";

export default gql`
	query cfGetChartFinancePlatform($from_date: String!, $to_date: String!, $time_type: String!, $list_channel_code: [String]) {
		cfGetChartFinancePlatform(from_date: $from_date, to_date: $to_date, list_channel_code: $list_channel_code, time_type: $time_type) {
			data {
				ads_expense,
                affiliate_marketing_expense,
                booking_koc_kol_expense,
                booking_self_channel_expense,
                coin_expense,
                commission_fee,
                corporate_management_expense,
                cost_price_before_vat,
                damaged_goods_shipping_expense,
                finacial_expense,
                finance_income,
                fixed_fee,
                gift_expense,
                gross_profit,
                infrastructure_fee,
                labor_expense,
                livestream_koc_kol_expense,
                livestream_self_channel_expense,
                management_and_administration_expense,
                marketing_fee,
                marketing_solution_expense,
                marketplace_fee,
                material_fee,
                net_profit,
                operating_expense,
                other_cost,
                other_expense,
                other_incurred_expenses,
                other_operating_expenses,
                other_profit,
                other_revenue,
                outsourcing_expense,
                payment_fee,
                promotion_expense,
                revenue_return_before_vat,
                revenue_sell_before_vat,
                sales_discount,
                sample_koc_expense,
                selling_expense,
                service_fee,
                shipping_expense,
                store_operation_fee,
                total_accounting_profit_before_tax,
                warehouse_fee,
                warehouse_fee_expense,
                warehouse_labor_expense,
                warehouse_rental_fee,
                net_revenue,
                cr,
                traffic
			}
			connector_channel_code
		}
	}
`;
