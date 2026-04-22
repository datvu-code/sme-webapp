import React, { Fragment, memo, useCallback, useMemo, useState } from 'react';
import Table from 'rc-table';
import 'rc-table/assets/index.css'
import clsx from 'clsx';
import { formatNumberToCurrency } from '../../../../../utils';
import { useQuery } from '@apollo/client';
import query_getFinanceDashboardTable from '../../../../../graphql/query_getFinanceDashboardTable';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { useIntl } from 'react-intl';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import {useLocation} from 'react-router-dom'
import queryString from 'querystring'


function CustomExpandIcon({ onExpand, record, expanded }) {
    return (
        <span style={{ minWidth: 25, display: 'inline-block' }}>
            <i
                className={clsx('fas text-dark cursor-pointer', expanded ? `fa-chevron-down` : `fa-chevron-right`)}
                style={{ color: '#c4c4c4', fontSize: '0.9rem' }}
                onClick={e => onExpand(record, e)}
            />
        </span>
    );
};

const TradingReportOverviewTable = ({ variables }) => {
    const { formatMessage } = useIntl();
	const location = useLocation()
	const params = queryString.parse(location.search.slice(1, 100000));

	const isMarketingView = useMemo(() => {
		if(params?.view_type == 'operation') {
			return true
		}
		return false
	}, [params?.view_type]) 
    const { data, loading } = useQuery(query_getFinanceDashboardTable, {
        variables,
        fetchPolicy: 'cache-and-network',
    });
    
    const dataTradingReportOverview = useMemo(() => {
		if (!data?.getFinanceDashboardTable) return [];

		const { dailyReportGrowth, dailyReportCompare, dailyReport } = data?.getFinanceDashboardTable || {};

		const dataTable = [
			{
				key: "revenue_sell_before_vat",
				code: "01",
				title: formatMessage({ defaultMessage: "Doanh thu bán hàng" }),
				value: dailyReport?.revenue_sell_before_vat ?? "--",
				compareValue: dailyReportCompare?.revenue_sell_before_vat ?? "--",
				type: dailyReportGrowth?.revenue_sell_before_vat >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.revenue_sell_before_vat,
			},
			{
				key: "revenue_return_before_vat",
				code: "02",
				title: formatMessage({ defaultMessage: "Doanh thu hàng bán trả lại" }),
				value: dailyReport?.revenue_return_before_vat ?? "--",
				compareValue: dailyReportCompare?.revenue_return_before_vat ?? "--",
				type: dailyReportGrowth?.revenue_return_before_vat >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.revenue_return_before_vat,
			},
			{
				key: "net_revenue",
				code: "03",
				title: formatMessage({ defaultMessage: "Doanh thu thuần" }),
				value: dailyReport?.net_revenue ?? "--",
				compareValue: dailyReportCompare?.net_revenue ?? "--",
				type: dailyReportGrowth?.net_revenue >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.net_revenue,
			},
			{
				key: "cost_price_before_vat",
				code: "04",
				title: formatMessage({ defaultMessage: "Giá vốn hàng bán" }),
				value: dailyReport?.cost_price_before_vat ?? "--",
				compareValue: dailyReportCompare?.cost_price_before_vat ?? "--",
				type: dailyReportGrowth?.cost_price_before_vat >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.cost_price_before_vat,
			},
			{
				key: "gross_profit",
				code: "05",
				title: formatMessage({ defaultMessage: "Lợi nhuận gộp" }),
				value: dailyReport?.gross_profit ?? "--",
				compareValue: dailyReportCompare?.gross_profit ?? "--",
				type: dailyReportGrowth?.gross_profit >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.gross_profit,
			},
			{
				key: "selling_expense",
				code: "06",
				title: formatMessage({ defaultMessage: "Chi phí Sales & Marketing" }),
				value: dailyReport?.selling_expense ?? "--",
				compareValue: dailyReportCompare?.selling_expense ?? "--",
				type: dailyReportGrowth?.selling_expense >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.selling_expense,
				children: !isMarketingView ? [
					{
						key: "marketplace_fee",
						code: "6.1",
						title: "Chi phí sàn",
						value: dailyReport?.marketplace_fee ?? "--",
						compareValue: dailyReportCompare?.marketplace_fee ?? "--",
						type: dailyReportGrowth?.marketplace_fee >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.marketplace_fee,
						children: [
							{
								key: "fixed_fee",
								code: "6.1.1",
								title: "Phí cố định",
								value: dailyReport?.fixed_fee ?? "--",
								compareValue: dailyReportCompare?.fixed_fee ?? "--",
								type: dailyReportGrowth?.fixed_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.fixed_fee,
							},
							{
								key: "payment_fee",
								code: "6.1.2",
								title: "Phí thanh toán",
								value: dailyReport?.payment_fee ?? "--",
								compareValue: dailyReportCompare?.payment_fee ?? "--",
								type: dailyReportGrowth?.payment_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.payment_fee,
							},
							{
								key: "service_fee",
								code: "6.1.3",
								title: "Phí dịch vụ",
								value: dailyReport?.service_fee ?? "--",
								compareValue: dailyReportCompare?.service_fee ?? "--",
								type: dailyReportGrowth?.service_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.service_fee,
							},
							{
								key: "infrastructure_fee",
								code: "6.1.4",
								title: "Phí hạ tầng",
								value: dailyReport?.infrastructure_fee ?? "--",
								compareValue: dailyReportCompare?.infrastructure_fee ?? "--",
								type: dailyReportGrowth?.infrastructure_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.infrastructure_fee,
							},
							{
								key: "other_fee",
								code: "6.1.5",
								title: "Chi phí nội sàn khác",
								value: dailyReport?.other_fee ?? "--",
								compareValue: dailyReportCompare?.other_fee ?? "--",
								type: dailyReportGrowth?.other_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.other_fee,
							},
						],
					},
					{
						key: "operating_expense",
						code: "6.2",
						title: "Chi phí vận hành",
						value: dailyReport?.operating_expense ?? "--",
						compareValue: dailyReportCompare?.operating_expense ?? "--",
						type: dailyReportGrowth?.operating_expense >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.operating_expense,
						children: [
							{
								key: "outsourcing_expense",
								code: "6.2.1",
								title: "Chi phí thuê ngoài",
								value: dailyReport?.outsourcing_expense ?? "--",
								compareValue: dailyReportCompare?.outsourcing_expense ?? "--",
								type: dailyReportGrowth?.outsourcing_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.outsourcing_expense,
								children: [
									{
										key: "store_operation_fee",
										code: "6.2.1.1",
										title: "Phí vận hành gian hàng đối tác",
										value: dailyReport?.store_operation_fee ?? "--",
										compareValue: dailyReportCompare?.store_operation_fee ?? "--",
										type: dailyReportGrowth?.store_operation_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.store_operation_fee,
									},
									{
										key: "commission_fee",
										code: "6.2.1.2",
										title: "Hoa hồng đối tác",
										value: dailyReport?.commission_fee ?? "--",
										compareValue: dailyReportCompare?.commission_fee ?? "--",
										type: dailyReportGrowth?.commission_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.commission_fee,
									},
									{
										key: "warehouse_fee",
										code: "6.2.1.3",
										title: "Phí kho bãi đối tác",
										value: dailyReport?.warehouse_fee ?? "--",
										compareValue: dailyReportCompare?.warehouse_fee ?? "--",
										type: dailyReportGrowth?.warehouse_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.warehouse_fee,
									},
								],
							},
							{
								key: "warehouse_labor_expense",
								code: "6.2.2",
								title: "Chi phí nhân công vận hành",
								value: dailyReport?.warehouse_labor_expense ?? "--",
								compareValue: dailyReportCompare?.warehouse_labor_expense ?? "--",
								type: dailyReportGrowth?.warehouse_labor_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.warehouse_labor_expense,
							},
							{
								key: "management_and_administration_expense",
								code: "6.2.3",
								title: "Chi phí quản lý và điều hành",
								value: dailyReport?.management_and_administration_expense ?? "--",
								compareValue: dailyReportCompare?.management_and_administration_expense ?? "--",
								type: dailyReportGrowth?.management_and_administration_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.management_and_administration_expense,
							},
							{
								key: "warehouse_fee_expense",
								code: "6.2.4",
								title: "Chi phí kho bãi",
								value: dailyReport?.warehouse_fee_expense ?? "--",
								compareValue: dailyReportCompare?.warehouse_fee_expense ?? "--",
								type: dailyReportGrowth?.warehouse_fee_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.warehouse_fee_expense,
								children: [
									{
										key: "warehouse_rental_fee",
										code: "6.2.4.1",
										title: "Phí thuê kho bãi",
										value: dailyReport?.warehouse_rental_fee ?? "--",
										compareValue: dailyReportCompare?.warehouse_rental_fee ?? "--",
										type: dailyReportGrowth?.warehouse_rental_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.warehouse_rental_fee,
									},
									{
										key: "material_fee",
										code: "6.2.4.2",
										title: "Phí vật tư",
										value: dailyReport?.material_fee ?? "--",
										compareValue: dailyReportCompare?.material_fee ?? "--",
										type: dailyReportGrowth?.material_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.material_fee,
									},
									{
										key: "labor_expense",
										code: "6.2.4.3",
										title: "Chi phí nhân công kho bãi",
										value: dailyReport?.labor_expense ?? "--",
										compareValue: dailyReportCompare?.labor_expense ?? "--",
										type: dailyReportGrowth?.labor_expense >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.labor_expense,
									},
									{
										key: "other_expense",
										code: "6.2.4.4",
										title: "Chi phí kho bãi khác",
										value: dailyReport?.other_expense ?? "--",
										compareValue: dailyReportCompare?.other_expense ?? "--",
										type: dailyReportGrowth?.other_expense >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.other_expense,
									},
								],
							},
							{
								key: "damaged_goods_shipping_expense",
								code: "6.2.5",
								title: "Chi phí hàng hỏng",
								value: dailyReport?.damaged_goods_shipping_expense ?? "--",
								compareValue: dailyReportCompare?.damaged_goods_shipping_expense ?? "--",
								type: dailyReportGrowth?.damaged_goods_shipping_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.damaged_goods_shipping_expense,
							},
							{
								key: "other_operating_expenses",
								code: "6.2.6",
								title: "Chi phí vận hành khác",
								value: dailyReport?.other_operating_expenses ?? "--",
								compareValue: dailyReportCompare?.other_operating_expenses ?? "--",
								type: dailyReportGrowth?.other_operating_expenses >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.other_operating_expenses,
							},
						],
					},
					{
						key: "marketing_fee",
						code: "6.3",
						title: "Chi phí Marketing",
						value: dailyReport?.marketing_fee ?? "--",
						compareValue: dailyReportCompare?.marketing_fee ?? "--",
						type: dailyReportGrowth?.marketing_fee >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.marketing_fee,
						children: [
							{
								key: "booking_koc_kol_expense",
								code: "6.3.1",
								title: "Chi phí booking KOCs/KOLs",
								value: dailyReport?.booking_koc_kol_expense ?? "--",
								compareValue: dailyReportCompare?.booking_koc_kol_expense ?? "--",
								type: dailyReportGrowth?.booking_koc_kol_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.booking_koc_kol_expense,
							},
							{
								key: "booking_self_channel_expense",
								code: "6.3.2",
								title: "Chi phí booking Self-channel",
								value: dailyReport?.booking_self_channel_expense ?? "--",
								compareValue: dailyReportCompare?.booking_self_channel_expense ?? "--",
								type: dailyReportGrowth?.booking_self_channel_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.booking_self_channel_expense,
							},
							{
								key: "livestream_koc_kol_expense",
								code: "6.3.3",
								title: "Chi phí livestream KOCs/KOLs",
								value: dailyReport?.livestream_koc_kol_expense ?? "--",
								compareValue: dailyReportCompare?.livestream_koc_kol_expense ?? "--",
								type: dailyReportGrowth?.livestream_koc_kol_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.livestream_koc_kol_expense,
							},
							{
								key: "livestream_self_channel_expense",
								code: "6.3.4",
								title: "Chi phí livestream Self-channel",
								value: dailyReport?.livestream_self_channel_expense ?? "--",
								compareValue: dailyReportCompare?.livestream_self_channel_expense ?? "--",
								type: dailyReportGrowth?.livestream_self_channel_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.livestream_self_channel_expense,
							},
							{
								key: "affiliate_marketing_expense",
								code: "6.3.5",
								title: "Chi phí Tiếp thị liên kết",
								value: dailyReport?.affiliate_marketing_expense ?? "--",
								compareValue: dailyReportCompare?.affiliate_marketing_expense ?? "--",
								type: dailyReportGrowth?.affiliate_marketing_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.affiliate_marketing_expense,
							},
							{
								key: "ads_expense",
								code: "6.3.6",
								title: "Chi phí Ads",
								value: dailyReport?.ads_expense ?? "--",
								compareValue: dailyReportCompare?.ads_expense ?? "--",
								type: dailyReportGrowth?.ads_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.ads_expense,
							},
							{
								key: "marketing_solution_expense",
								code: "6.3.7",
								title: "Chi phí Marketing Solution",
								value: dailyReport?.marketing_solution_expense ?? "--",
								compareValue: dailyReportCompare?.marketing_solution_expense ?? "--",
								type: dailyReportGrowth?.marketing_solution_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.marketing_solution_expense,
							},
							{
								key: "coin_expense",
								code: "6.3.8",
								title: "Chi phí xu",
								value: dailyReport?.coin_expense ?? "--",
								compareValue: dailyReportCompare?.coin_expense ?? "--",
								type: dailyReportGrowth?.coin_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.coin_expense,
							},
							{
								key: "sample_koc_expense",
								code: "6.3.9",
								title: "Chi phí sample KOC",
								value: dailyReport?.sample_koc_expense ?? "--",
								compareValue: dailyReportCompare?.sample_koc_expense ?? "--",
								type: dailyReportGrowth?.sample_koc_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.sample_koc_expense,
							},
							{
								key: "shipping_expense",
								code: "6.3.10",
								title: "Chi phí ship hàng",
								value: dailyReport?.shipping_expense ?? "--",
								compareValue: dailyReportCompare?.shipping_expense ?? "--",
								type: dailyReportGrowth?.shipping_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.shipping_expense,
							},
						],
					},
					{
						key: "promotion_expense",
						code: "6.4",
						title: "Chi phí khuyến mãi",
						value: dailyReport?.promotion_expense ?? "--",
						compareValue: dailyReportCompare?.promotion_expense ?? "--",
						type: dailyReportGrowth?.promotion_expense >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.promotion_expense,
						children: [
							{
								key: "gift_expense",
								code: "6.4.1",
								title: "Chi phí quà tặng",
								value: dailyReport?.gift_expense ?? "--",
								compareValue: dailyReportCompare?.gift_expense ?? "--",
								type: dailyReportGrowth?.gift_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.gift_expense,
							},
							{
								key: "sales_discount",
								code: "6.4.2",
								title: "Giảm giá bán hàng",
								value: dailyReport?.sales_discount ?? "--",
								compareValue: dailyReportCompare?.sales_discount ?? "--",
								type: dailyReportGrowth?.sales_discount >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.sales_discount,
							},
						],
					},
				] : [
					{
						key: "traffic",
						code: "6.1",
						title: "Traffic",
						value: dailyReport?.traffic ?? "--",
						compareValue: dailyReportCompare?.traffic ?? "--",
						type: dailyReportGrowth?.traffic >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.traffic,
						children: [
							{
								key: "fixed_fee",
								code: "6.1.1",
								title: "Phí cố định",
								value: dailyReport?.fixed_fee ?? "--",
								compareValue: dailyReportCompare?.fixed_fee ?? "--",
								type: dailyReportGrowth?.fixed_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.fixed_fee,
							},
							{
								key: "payment_fee",
								code: "6.1.2",
								title: "Phí thanh toán",
								value: dailyReport?.payment_fee ?? "--",
								compareValue: dailyReportCompare?.payment_fee ?? "--",
								type: dailyReportGrowth?.payment_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.payment_fee,
							},
							{
								key: "service_fee",
								code: "6.1.3",
								title: "Phí dịch vụ",
								value: dailyReport?.service_fee ?? "--",
								compareValue: dailyReportCompare?.service_fee ?? "--",
								type: dailyReportGrowth?.service_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.service_fee,
							},
							{
								key: "infrastructure_fee",
								code: "6.1.4",
								title: "Phí hạ tầng",
								value: dailyReport?.infrastructure_fee ?? "--",
								compareValue: dailyReportCompare?.infrastructure_fee ?? "--",
								type: dailyReportGrowth?.infrastructure_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.infrastructure_fee,
							},
							{
								key: "other_fee",
								code: "6.1.5",
								title: "Chi phí nội sàn khác",
								value: dailyReport?.other_fee ?? "--",
								compareValue: dailyReportCompare?.other_fee ?? "--",
								type: dailyReportGrowth?.other_fee >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.other_fee,
							},
							{
								key: "booking_koc_kol_expense",
								code: "6.1.6",
								title: "Chi phí booking KOCs/KOLs",
								value: dailyReport?.booking_koc_kol_expense ?? "--",
								compareValue: dailyReportCompare?.booking_koc_kol_expense ?? "--",
								type: dailyReportGrowth?.booking_koc_kol_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.booking_koc_kol_expense,
							},
							{
								key: "booking_self_channel_expense",
								code: "6.1.7",
								title: "Chi phí booking Self-channel",
								value: dailyReport?.booking_self_channel_expense ?? "--",
								compareValue: dailyReportCompare?.booking_self_channel_expense ?? "--",
								type: dailyReportGrowth?.booking_self_channel_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.booking_self_channel_expense,
							},
							{
								key: "livestream_koc_kol_expense",
								code: "6.1.8",
								title: "Chi phí livestream KOCs/KOLs",
								value: dailyReport?.livestream_koc_kol_expense ?? "--",
								compareValue: dailyReportCompare?.livestream_koc_kol_expense ?? "--",
								type: dailyReportGrowth?.livestream_koc_kol_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.livestream_koc_kol_expense,
							},
							{
								key: "livestream_self_channel_expense",
								code: "6.1.9",
								title: "Chi phí livestream Self-channel",
								value: dailyReport?.livestream_self_channel_expense ?? "--",
								compareValue: dailyReportCompare?.livestream_self_channel_expense ?? "--",
								type: dailyReportGrowth?.livestream_self_channel_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.livestream_self_channel_expense,
							},
							{
								key: "affiliate_marketing_expense",
								code: "6.1.10",
								title: "Chi phí Tiếp thị liên kết",
								value: dailyReport?.affiliate_marketing_expense ?? "--",
								compareValue: dailyReportCompare?.affiliate_marketing_expense ?? "--",
								type: dailyReportGrowth?.affiliate_marketing_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.affiliate_marketing_expense,
							},
							{
								key: "ads_expense",
								code: "6.1.11",
								title: "Chi phí Ads",
								value: dailyReport?.ads_expense ?? "--",
								compareValue: dailyReportCompare?.ads_expense ?? "--",
								type: dailyReportGrowth?.ads_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.ads_expense,
							},
							{
								key: "marketing_solution_expense",
								code: "6.1.12",
								title: "Chi phí Marketing Solution",
								value: dailyReport?.marketing_solution_expense ?? "--",
								compareValue: dailyReportCompare?.marketing_solution_expense ?? "--",
								type: dailyReportGrowth?.marketing_solution_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.marketing_solution_expense,
							},
							{
								key: "coin_expense",
								code: "6.1.13",
								title: "Chi phí xu",
								value: dailyReport?.coin_expense ?? "--",
								compareValue: dailyReportCompare?.coin_expense ?? "--",
								type: dailyReportGrowth?.coin_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.coin_expense,
							},
							{
								key: "sample_koc_expense",
								code: "6.1.14",
								title: "Chi phí sample KOC",
								value: dailyReport?.sample_koc_expense ?? "--",
								compareValue: dailyReportCompare?.sample_koc_expense ?? "--",
								type: dailyReportGrowth?.sample_koc_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.sample_koc_expense,
							},
							{
								key: "shipping_expense",
								code: "6.1.15",
								title: "Chi phí ship hàng",
								value: dailyReport?.shipping_expense ?? "--",
								compareValue: dailyReportCompare?.shipping_expense ?? "--",
								type: dailyReportGrowth?.shipping_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.shipping_expense,
							},
						],
					},
					{
						key: "cr",
						code: "6.2",
						title: "CR",
						value: dailyReport?.cr ?? "--",
						compareValue: dailyReportCompare?.cr ?? "--",
						type: dailyReportGrowth?.cr >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.cr,
						children: [
							{
								key: "gift_expense",
								code: "6.2.1",
								title: "Chi phí quà tặng",
								value: dailyReport?.gift_expense ?? "--",
								compareValue: dailyReportCompare?.gift_expense ?? "--",
								type: dailyReportGrowth?.gift_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.gift_expense,
							},
							{
								key: "sales_discount",
								code: "6.2.2",
								title: "Giảm giá bán hàng",
								value: dailyReport?.sales_discount ?? "--",
								compareValue: dailyReportCompare?.sales_discount ?? "--",
								type: dailyReportGrowth?.sales_discount >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.sales_discount,
							},
						]
					},
					{
						key: "operating_expense",
						code: "6.3",
						title: "Chi phí vận hành",
						value: dailyReport?.operating_expense ?? "--",
						compareValue: dailyReportCompare?.operating_expense ?? "--",
						type: dailyReportGrowth?.operating_expense >= 0 ? "increase" : "decrease",
						ratio: dailyReportGrowth?.operating_expense,
						children: [
							{
								key: "outsourcing_expense",
								code: "6.3.1",
								title: "Chi phí thuê ngoài",
								value: dailyReport?.outsourcing_expense ?? "--",
								compareValue: dailyReportCompare?.outsourcing_expense ?? "--",
								type: dailyReportGrowth?.outsourcing_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.outsourcing_expense,
								children: [
									{
										key: "store_operation_fee",
										code: "6.3.1.1",
										title: "Phí vận hành gian hàng đối tác",
										value: dailyReport?.store_operation_fee ?? "--",
										compareValue: dailyReportCompare?.store_operation_fee ?? "--",
										type: dailyReportGrowth?.store_operation_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.store_operation_fee,
									},
									{
										key: "commission_fee",
										code: "6.3.1.2",
										title: "Hoa hồng đối tác",
										value: dailyReport?.commission_fee ?? "--",
										compareValue: dailyReportCompare?.commission_fee ?? "--",
										type: dailyReportGrowth?.commission_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.commission_fee,
									},
									{
										key: "warehouse_fee",
										code: "6.3.1.3",
										title: "Phí kho bãi đối tác",
										value: dailyReport?.warehouse_fee ?? "--",
										compareValue: dailyReportCompare?.warehouse_fee ?? "--",
										type: dailyReportGrowth?.warehouse_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.warehouse_fee,
									},
								],
							},
							{
								key: "warehouse_labor_expense",
								code: "6.3.2",
								title: "Chi phí nhân công",
								value: dailyReport?.warehouse_labor_expense ?? "--",
								compareValue: dailyReportCompare?.warehouse_labor_expense ?? "--",
								type: dailyReportGrowth?.warehouse_labor_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.warehouse_labor_expense,
							},
							{
								key: "management_and_administration_expense",
								code: "6.3.3",
								title: "Chi phí quản lý và điều hành",
								value: dailyReport?.management_and_administration_expense ?? "--",
								compareValue: dailyReportCompare?.management_and_administration_expense ?? "--",
								type: dailyReportGrowth?.management_and_administration_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.management_and_administration_expense,
							},
							{
								key: "warehouse_fee_expense",
								code: "6.3.4",
								title: "Chi phí kho bãi",
								value: dailyReport?.warehouse_fee_expense ?? "--",
								compareValue: dailyReportCompare?.warehouse_fee_expense ?? "--",
								type: dailyReportGrowth?.warehouse_fee_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.warehouse_fee_expense,
								children: [
									{
										key: "warehouse_rental_fee",
										code: "6.3.4.1",
										title: "Phí thuê kho bãi",
										value: dailyReport?.warehouse_rental_fee ?? "--",
										compareValue: dailyReportCompare?.warehouse_rental_fee ?? "--",
										type: dailyReportGrowth?.warehouse_rental_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.warehouse_rental_fee,
									},
									{
										key: "material_fee",
										code: "6.3.4.2",
										title: "Phí vật tư",
										value: dailyReport?.material_fee ?? "--",
										compareValue: dailyReportCompare?.material_fee ?? "--",
										type: dailyReportGrowth?.material_fee >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.material_fee,
									},
									{
										key: "labor_expense",
										code: "6.3.4.3",
										title: "Chi phí nhân công kho bãi",
										value: dailyReport?.labor_expense ?? "--",
										compareValue: dailyReportCompare?.labor_expense ?? "--",
										type: dailyReportGrowth?.labor_expense >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.labor_expense,
									},
									{
										key: "other_expense",
										code: "6.3.4.4",
										title: "Chi phí kho bãi khác",
										value: dailyReport?.other_expense ?? "--",
										compareValue: dailyReportCompare?.other_expense ?? "--",
										type: dailyReportGrowth?.other_expense >= 0 ? "increase" : "decrease",
										ratio: dailyReportGrowth?.other_expense,
									},
								],
							},
							{
								key: "damaged_goods_shipping_expense",
								code: "6.3.5",
								title: "Chi phí hàng hỏng",
								value: dailyReport?.damaged_goods_shipping_expense ?? "--",
								compareValue: dailyReportCompare?.damaged_goods_shipping_expense ?? "--",
								type: dailyReportGrowth?.damaged_goods_shipping_expense >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.damaged_goods_shipping_expense,
							},
							{
								key: "other_operating_expenses",
								code: "6.3.6",
								title: "Chi phí vận hành khác",
								value: dailyReport?.other_operating_expenses ?? "--",
								compareValue: dailyReportCompare?.other_operating_expenses ?? "--",
								type: dailyReportGrowth?.other_operating_expenses >= 0 ? "increase" : "decrease",
								ratio: dailyReportGrowth?.other_operating_expenses,
							},
						],
					},
				] ,
			},
			{
				key: "corporate_management_expense",
				code: "07",
				title: formatMessage({ defaultMessage: "Chi phí vận hành nội bộ" }),
				value: dailyReport?.corporate_management_expense ?? "--",
				compareValue: dailyReportCompare?.corporate_management_expense ?? "--",
				type: dailyReportGrowth?.corporate_management_expense >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.corporate_management_expense,
			},
			{
				key: "net_profit",
				code: "08",
				title: formatMessage({ defaultMessage: "Lợi nhuận thuần" }),
				value: dailyReport?.net_profit ?? "--",
				compareValue: dailyReportCompare?.net_profit ?? "--",
				type: dailyReportGrowth?.net_profit >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.net_profit,
			},
			{
				key: "other_cost",
				code: "09",
				title: formatMessage({ defaultMessage: "Chi phí khác" }),
				value: dailyReport?.other_cost ?? "--",
				compareValue: dailyReportCompare?.other_cost ?? "--",
				type: dailyReportGrowth?.other_cost >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.other_cost,
			},
			{
				key: "total_accounting_profit_before_tax",
				code: "10",
				title: formatMessage({ defaultMessage: "Tổng lợi nhuận kế toán trước thuế" }),
				value: dailyReport?.total_accounting_profit_before_tax ?? "--",
				compareValue: dailyReportCompare?.total_accounting_profit_before_tax ?? "--",
				type: dailyReportGrowth?.total_accounting_profit_before_tax >= 0 ? "increase" : "decrease",
				ratio: dailyReportGrowth?.total_accounting_profit_before_tax,
			},
		];
		return dataTable;
	}, [data, isMarketingView]);

    const columns = [
        {
            title: 'Mã số',
            dataIndex: 'code',
            key: 'code',
            width: '8%',
            align: 'center',
            render: (item, record, index) => {
                if (record?.key === 'profit') return null;

                return <span className='font-weight-bolder'>{item}</span>;
            }
        },
        {
            title: 'Khoản mục',
            dataIndex: 'title',
            key: 'title',
            align: 'left',
            render(item, record, index) {
                const [isParent, isRowDefault] = [record?.children?.length > 0, record?.key === 'profit'];
                let level = 1;
                if (record.code.includes('.')) {
                    level = record.code.split('.').length; // Xác định cấp dựa vào số dấu chấm
                }

                const styleMap = {
                    1: { fontSize: 16, fontWeight: 700, marginLeft: !isParent ? 26 : 0 },
                    2: { fontSize: 14, fontWeight: 600, fontStyle: 'italic', marginLeft: !isParent ? 30 : 4},
                    3: { fontSize: 13, fontWeight: 400, marginLeft: !isParent ? 34 : 8 },
                    4: { fontSize: 13, fontWeight: 400, fontStyle: 'italic', marginLeft: !isParent ? 38 : 12 }
                };
                if (isRowDefault) {
                    return <div className='d-flex justify-content-between'>
                        <div className='d-flex flex-column ml-8'>
                            <strong className='mb-2'>{item}</strong>
                            <strong className='mb-2'>{record?.titleMargin}</strong>
                            <strong>{record?.titleAmountOrder}</strong>
                        </div>
                    </div>
                } else {
                    return (
                        <span style={styleMap[level]}>
                            {item}
                        </span>
                    )
                }
            },
        },
        {
            title: 'Giá trị',
            dataIndex: 'value',
            key: 'value',
            width: '18%',
            align: 'right',
            render: (item, record) => {
                const [isParent, isRowDefault] = [record?.children?.length > 0, record?.key === 'profit'];
                if (isRowDefault) {
                    return <div className='d-flex flex-column'>
                        <span className={clsx('font-weight-bolder mb-2', item >= 0 ? 'text-success' : 'text-danger')}>
                            {typeof item == 'number' ? `${formatNumberToCurrency(item)}đ` : item}
                        </span>
                        <span className={clsx('font-weight-bolder mb-2', record?.valueMargin >= 0 ? 'text-success' : 'text-danger')}>
                            {typeof record?.valueMargin == 'number' ? `${formatNumberToCurrency(record?.valueMargin)}%` : record?.valueMargin}
                        </span>

                        <span className={clsx('font-weight-bolder')}>
                            {typeof record?.valueAmountOrder == 'number' ? `${formatNumberToCurrency(record?.valueAmountOrder)}` : record?.valueAmountOrder}
                        </span>

                    </div>
                } else {
                    return <span className={clsx(record?.code?.length == 2 && 'font-weight-bolder')}>
                        {typeof item == 'number' ? `${formatNumberToCurrency(item)}đ` : item}
                    </span>
                }
            }
        },
        {
            title: 'Tăng trưởng',
            dataIndex: 'ratio',
            key: 'ratio',
            width: '15%',
            align: 'center',
            render: (item, record) => {
                return <OverlayTrigger
                    placement='bottom'
                    overlay={
                        <Tooltip>
                            <div className='d-flex flex-column align-items-center'>
                                <span className='mb-2 fs-14'>
                                    ({data?.getFinanceDashboardTable?.previous_label})
                                </span>
                                <span className={clsx('fs-14 font-weight-bolder')}>
                                    {typeof record?.compareValue == 'number' ? `${formatNumberToCurrency(record?.compareValue)}đ` : record?.compareValue}
                                </span>
                            </div>
                        </Tooltip>
                    }
                >
                    <div className='d-flex align-items-center justify-content-center'>
                        {typeof item == 'number' && (
                            <>
                                {record?.type == 'increase' ? (
                                    <i
                                        className={`fas fa-sort-up mr-2`}
                                        style={{ color: '#00DB6D', position: 'relative', top: 3 }}
                                    />
                                ) : (
                                    <i
                                        className={`fas fa-sort-down mr-1`}
                                        style={{ color: '#FF0000', position: 'relative', top: -2 }}
                                    />
                                )}
                            </>
                        )}
                        <span className={clsx((record?.code?.length == 2 || record?.key === 'profit') && 'font-weight-bolder')}>
                            {typeof item == 'number' ? `${Math.abs(item)}%` : '--'}
                        </span>
                    </div>
                </OverlayTrigger>
            }
        },
    ];

    return (
        <Fragment>
            <div style={{ position: 'relative' }}>
                {loading && <div style={{ position: 'absolute', top: '20%', left: '50%', zIndex: 99 }}>
                    <span className="spinner spinner-primary" />
                </div>}
                <Table
                    style={loading ? { opacity: 0.4 } : {}}
                    className="upbase-table"
                    columns={columns}
                    data={dataTradingReportOverview}
                    tableLayout="auto"
                    rowKey="key"
                    sticky={{
                        offsetHeader: 45,
                    }}
                    scroll={{ x: 'max-content' }}  
					expandable={{
                        rowExpandable: (record, index) => {
                        },
                        expandIconColumnIndex: 1,
                        expandIcon: (item) => {
                            if (item?.record?.children?.length > 0) {
                                return CustomExpandIcon(item);
                            }
                            return <span style={{ minWidth: 26 }} />;
                        }
                    }}
                    emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}</span>
                    </div>}
                />
            </div>
        </Fragment>
    )
};

export default memo(TradingReportOverviewTable);