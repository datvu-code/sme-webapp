import gql from "graphql-tag";

export default gql`
  query getFinanceDashboardChart($compare_type: Float!, $date_type: Int!, $from_date: String!, $list_store_id: [Int], $order_type: String!, $to_date: String!, $connector_channel_code: [String!]!) {
    getFinanceDashboardChart(compare_type: $compare_type, date_type: $date_type, from_date: $from_date, order_type: $order_type, to_date: $to_date, list_store_id: $list_store_id, connector_channel_code: $connector_channel_code) {
        warehouse_rental_fee
				warehouse_labor_expense
				warehouse_fee_expense
				warehouse_fee
				total_accounting_profit_before_tax
				store_operation_fee
				shipping_expense
				shipping_discount_service_fee
				service_fee
				selling_expense
				sample_koc_expense
				sales_discount
				revenue_sell_before_vat
				revenue_return_before_vat
				promotion_expense
				payment_fee
				outsourcing_expense
				other_revenue
				other_profit
				other_operating_expenses
				other_incurred_expenses
				other_expense
				other_cost
				operating_expense
				net_profit
				material_fee
				marketplace_fee
				marketing_solution_expense
				marketing_fee
				management_and_administration_expense
				livestream_self_channel_expense
				livestream_koc_kol_expense
				labor_expense
				infrastructure_fee
				gross_profit
				gift_expense
				fixed_fee
				finance_income
				finacial_expense
				damaged_goods_shipping_expense
				cost_price_before_vat
				corporate_management_expense
				commission_fee
				coin_expense
				booking_self_channel_expense
				booking_koc_kol_expense
				affiliate_marketing_expense
				ads_expense       
        label
    }
  }
`;
