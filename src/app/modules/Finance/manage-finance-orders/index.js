import React, { memo, useMemo, useState, useLayoutEffect, useEffect, useRef, Fragment } from "react";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import queryString from "querystring";
import { useLocation } from "react-router-dom";
import OrderFilter from "./filter/OrderFilter";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from "react-helmet-async";
import { useSubheader } from "../../../../_metronic/layout";
import { useQuery } from "@apollo/client";
import query_getListFinanceOrder from "../../../../graphql/query_getListFinanceOrder";
import query_sme_catalog_product_variant_finance from "../../../../graphql/query_sme_catalog_product_variant_finance";
import { useIntl } from "react-intl";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";
import client from "../../../../apollo";
import dayjs from "dayjs";
import ExportFinanceOrderDialog from "./ExportFinanceOrderDialog";
import { STATUS_ORDER_DETAIL, TAB_SELL_PRODUCT } from "./constants";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import FinanceOrderTable from "./FinanceOrderTable";

export default memo(() => {
	const params = queryString.parse(useLocation().search.slice(1, 100000));
	const { setBreadcrumbs } = useSubheader();
	const { formatMessage } = useIntl();
	const [valueRangeTime, setValueRangeTime] = useState(null);
	const [typeSearchTime, setTypeSearchTime] = useState("order_at");
	const [keywordType, setKeywordType] = useState(null);

	const [dialogExportFile, setDialogExportFile] = useState(false);

	const [dataTable, setDataTable] = useState([]);
	const [loading, setLoading] = useState(false);

	useLayoutEffect(() => {
		setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Đơn bán hàng" }) }]);
	}, []);
	const [ids, setIds] = useState([]);
	const [filterSectionHeight, setFilterSectionHeight] = useState(0);
	const filterSectionRef = useRef(null);

	useEffect(() => {
		const el = filterSectionRef.current;
		if (!el) return;
		const observer = new ResizeObserver((entries) => {
			const { height } = entries[0]?.contentRect ?? {};
			if (typeof height === "number") setFilterSectionHeight(height);
		});
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
		fetchPolicy: "cache-and-network",
	});

	// Get Amis provider ID
	const amisProviderId = useMemo(() => {
		if (!dataProviderConnected?.prvListProviderConnected?.data) return null;
		const amisProvider = dataProviderConnected.prvListProviderConnected.data.find(
			(provider) => provider?.system_code === "amis"
		);
		return amisProvider?.id || null;
	}, [dataProviderConnected]);

	useMemo(() => {
		if (!!params?.is_old_order) {
			setValueRangeTime([
				new Date(
					dayjs()
						.subtract(179, "day")
						.startOf("day")
				),
				new Date(
					dayjs()
						.subtract(150, "day")
						.endOf("day")
				),
			]);
		} else {
			setValueRangeTime([
				new Date(
					dayjs().subtract(6, "day").startOf("day")
				),
				new Date(
					dayjs().endOf("day")
				),
			]);
		}
	}, [params?.is_old_order, params?.tab]);

	const object_type = params?.tab ? +params?.tab : TAB_SELL_PRODUCT;

	const from_date = useMemo(() => {
		if (!params?.gt && !!params?.is_old_order && valueRangeTime?.length > 0) {
			return dayjs()
				.subtract(179, "day")
				.startOf("day")
				.format("YYYY-MM-DD HH:mm:00");
		}

		if (!params?.gt && !params?.is_old_order && valueRangeTime?.length > 0) {
			return dayjs()
				.subtract(6, "day")
				.startOf("day")
				.format("YYYY-MM-DD HH:mm:00");
		}

		return params?.gt ? dayjs.unix(params?.gt).format("YYYY-MM-DD HH:mm:00") : null;
	}, [params?.gt, params?.is_old_order, valueRangeTime]);

	const to_date = useMemo(() => {
		if (!params?.lt && !!params?.is_old_order && valueRangeTime?.length > 0) {
			return dayjs()
				.subtract(150, "day")
				.endOf("day")
				.format("YYYY-MM-DD HH:mm:59");
		}

		if (!params?.lt && !params?.is_old_order && valueRangeTime?.length > 0) {
			return dayjs()
				.endOf("day")
				.format("YYYY-MM-DD HH:mm:59");
		}

		return params?.lt ? dayjs.unix(params?.lt).format("YYYY-MM-DD HH:mm:59") : null;
	}, [params?.lt, params?.is_old_order, valueRangeTime]);

	const time_type = useMemo(() => {
		try {
			if (params?.tab == 2) {
				return {
					time_type: params?.time_type || "returned_time",
				};
			}
			return {
				time_type: params?.time_type || "order_at",
			};
		} catch (error) {
			if (params?.tab == 2) {
				return {
					time_type: "returned_time",
				};
			}
			return {
				time_type: "order_at",
			};
		}
	}, [params?.time_type, params?.tab]);

	const order_type = useMemo(() => {
		try {
			if (params?.return_cancel_type) {
				return {
					order_type: +params?.return_cancel_type,
				};
			}
			return {};
		} catch (error) {
			return {};
		}
	}, [params?.return_cancel_type]);

	const is_return_partial = useMemo(() => {
		try {
			if (params?.return_type) {
				return {
					is_return_partial: +params?.return_type,
				};
			}
			return {};
		} catch (error) {
			return {};
		}
	}, [params?.return_type]);

	const has_price = useMemo(() => {
		try {
			if (params?.price_type) {
				return {
					has_price: +params?.price_type,
				};
			}
			return {};
		} catch (error) {
			return {};
		}
	}, [params?.price_type]);

	const connector_channel_code = useMemo(() => {
		if (params.channel) {
			return params.channel?.split(",");
		}
		return null;
	}, [params.channel]);

	const order_status = useMemo(() => {
		return !!params.order_status ? { order_status: params.order_status } : {};
	}, [params.order_status]);

	const keyword = useMemo(() => {
		if (params.q) {
			setKeywordType(+params.search_type || 1);
			return params?.q;
		}
		return null;
	}, [params.q, params.search_type]);

	const invoice_cancel = useMemo(() => {
		return params.invoiceCancel ? { invoice_cancel: +params.invoiceCancel } : {};
	}, [params.invoiceCancel]);

	const invoice_exported = useMemo(() => {
		if (!params.invoice) return {}
		if (params?.invoice == 5 || params?.invoice == 7) {
			return { invoice_statuses: [2, 3, 7] }
		} else if (params?.invoice == 8) {
			return { invoice_statuses: [4] }
		} else if (params?.invoice == 4) {
			return { invoice_statuses: [5, 6] }
		} else if (params?.invoice == 1) {
			return { invoice_statuses: [1, 7] }
		} else if (params?.invoice == 3) {
			return { invoice_statuses: [3, 8] }
		}
		return { invoice_statuses: [+params?.invoice] }
	}, [params.invoice]);

	const need_export = useMemo(() => {
		if (params?.invoice == 6) {
			return {
				inv_input_reference_type: 0,
				invoice_status: null,
				invoice_statuses: [1],
				inv_input_statuses: [2],
				inv_input_ref_status: null,
				inv_reference_type: null
			};
		}
	}, [params?.invoice])

	const need_adjust = useMemo(() => {
		if (params?.invoice == 9) {
			return {
				invoice_status: null,
				invoice_statuses: [3],
				inv_input_statuses: [2],
				inv_input_reference_type: 2,
				inv_reference_type: 0
			};
		}
	}, [params?.invoice])

	const need_replace = useMemo(() => {
		if (params?.invoice == 10) {
			return {
				invoice_status: null,
				invoice_statuses: [3],
				inv_input_statuses: [2],
				inv_input_reference_type: 1,
				inv_reference_type: 0
			};
		}
	}, [params?.invoice])

	const is_lower_cost_price = useMemo(() => {
		return params?.is_lower_cost_price == 0 || !!params?.is_lower_cost_price ? +params?.is_lower_cost_price : null;
	}, params?.is_lower_cost_price);

	const is_old_order = useMemo(() => {
		if (!params.is_old_order) return {};

		return { is_old_order: Number(params?.is_old_order) };
	}, [params.is_old_order]);

	const payment_method = useMemo(() => {
		return params.payments ? params.payments : null;
	}, [params.payments]);

	const store_id = useMemo(() => {
		return params.stores ? params.stores?.split(",")?.map((store) => +store) : null;
	}, [params.stores]);

	const list_sme_warehouse_id = useMemo(() => {
		return params.warehouses ? params.warehouses?.split(",")?.map((store) => +store) : null;
	}, [params.warehouses]);

	const cost_price = useMemo(() => {
		return params.capital_price_status ? +params.capital_price_status : null;
	}, [params.capital_price_status]);

	const warehouse_status = useMemo(() => {
		return params.warehouse_status ? +params.warehouse_status : null;
	}, [params.warehouse_status]);

	const verify_status = useMemo(() => {
		return params.verify_status ? +params.verify_status : null;
	}, [params.verify_status]);

	const list_source = useMemo(() => {
		return params.list_source ? params.list_source?.split(",") : null;
	}, [params.list_source]);

	const erp_status = useMemo(() => {
		return params.erp_status ? params.erp_status?.split(",")?.map(item => +item) : null;
	}, [params.erp_status]);

	const invoice_status_return_orders = useMemo(() => {
		return !!params.invoice_status_return_orders ? params.invoice_status_return_orders?.split(",")?.map(item => item) : null;
	}, [params.invoice_status_return_orders]);

	const sale_document_origin_status = useMemo(() => {
		return !!params.sale_document_origin_status ? params.sale_document_origin_status : null;
	}, [params.sale_document_origin_status]);

	const abnormal = useMemo(() => {
		return params?.order_type == 0 || !!params?.order_type ? +params?.order_type : null;
	}, [params?.order_type]);

	const is_kol = useMemo(() => {
		return params?.is_kol == 0 || !!params?.is_kol ? +params?.is_kol : null;
	}, [params?.is_kol])

	const is_invoice_error = useMemo(() => {
		return params?.is_invoice_error == 0 || !!params?.is_invoice_error ? +params?.is_invoice_error : null;
	}, [params?.is_invoice_error])

	const page = useMemo(() => {
		try {
			let _page = Number(params.page);
			if (!Number.isNaN(_page)) {
				return Math.max(1, _page);
			} else {
				return 1;
			}
		} catch (error) {
			return 1;
		}
	}, [params.page]);

	const limit = useMemo(() => {
		try {
			let _value = Number(params.limit);
			if (!Number.isNaN(_value)) {
				return Math.max(25, _value);
			} else {
				return 25;
			}
		} catch (error) {
			return 25;
		}
	}, [params.limit]);

	const inv_reference_type = useMemo(() => {
		if (!params?.invoice || params?.invoice == 4 || params?.invoice == 8) {
			return {
				inv_reference_type: null
			}
		} else if (params?.invoice == 7) {
			return {
				inv_reference_type: 1
			}
		} else if (params?.invoice == 5) {
			return {
				inv_reference_type: 2
			}
		} else {
			return {
				inv_reference_type: 0
			}
		}
	}, [params?.invoice])


	const sub_tab = useMemo(() => {
		if (params?.sub_tab == 'pending') {
			return {
				invoice_statuses: [2]
			}
		} else if (params?.sub_tab == 'approved') {
			return {
				invoice_statuses: [3]
			}
		}

		if (params?.sub_tab == 'normal') {
			return {
				refund: 0
			}
		} else if (params?.sub_tab == 'returned') {
			return {
				refund: 1
			}
		} else if (params?.sub_tab == 'manual') {
			return {
				invoice_statuses: [8],
				refund: -1
			}
		}

		if (params?.sub_tab == 'not_has_vat') {
			return {
				has_vat: 0,
			};
		} else if (params?.sub_tab == 'has_vat') {
			return {
				has_vat: 1,
			};
		} else if (params?.sub_tab == 'need_update_info') {
			return {
				has_invoice: 1
			}
		} else if (params?.sub_tab == 'error') {
			return {
				invoice_statuses: [7]
			}
		}

		if (params?.sub_tab == 'new') {
			return {
				inv_reference_type: 0
			}
		} else if (params?.sub_tab == 'adjust') {
			return {
				inv_reference_type: 2
			}
		} else if (params?.sub_tab == 'replacement') {
			return {
				inv_reference_type: 1
			}
		}

		if (params?.sub_tab == 'cancelled') {
			return {
				invoice_statuses: [5]
			}
		} else if (params?.sub_tab == 'removed') {
			return {
				invoice_statuses: [6]
			}
		}

		return {}
	}, [params?.sub_tab])

	const is_refund = useMemo(() => {
		if (params?.refund == 1) {
			return {
				refund: 0
			}
		} else if (params?.refund == 2) {
			return {
				refund: 1
			}
		}
	}, [params?.refund])

	let whereCondition = useMemo(() => {
		return {
			...(connector_channel_code ? { connector_channel_code: [...connector_channel_code] } : {}),
			...(cost_price ? { cost_price: cost_price } : {}),
			...(from_date ? { from_date: from_date } : {}),
			...(keyword ? { keyword: keyword } : {}),
			...(keywordType ? { keyword_type: keywordType } : {}),
			...(object_type ? { object_type: object_type } : {}),
			...(payment_method ? { payment_method: payment_method } : {}),
			...(list_source ? { list_source: list_source } : {}),
			...(erp_status ? { erp_status: erp_status } : {}),
			...(invoice_status_return_orders ? { invoice_status_return_orders: invoice_status_return_orders } : {}),
			...(sale_document_origin_status ? { sale_document_origin_status: sale_document_origin_status } : {}),
			...(params?.erp_provider_connected_id
				? {
					erp_provider_connected_id: params.erp_provider_connected_id
						.split(",")
						.map((x) => Number(x))
				}
				: {}),
			...order_status,
			per_page: limit,
			page: page,
			...(to_date ? { to_date: to_date } : {}),
			...(store_id ? { store_id: [...store_id] } : {}),
			...(list_sme_warehouse_id ? { list_sme_warehouse_id: [...list_sme_warehouse_id] } : {}),
			...(warehouse_status ? { warehouse_status: warehouse_status } : {}),
			...(verify_status ? { verify_status: verify_status } : {}),
			...time_type,
			...invoice_exported,
			...invoice_cancel,
			...is_old_order,
			is_lower_cost_price,
			abnormal,
			...order_type,
			...is_return_partial,
			...has_price,
			...inv_reference_type,
			...sub_tab,
			...need_export,
			...need_adjust,
			...need_replace,
			...(is_kol !== null ? { is_kol } : {}),
			...(is_invoice_error !== null ? { is_invoice_error } : {}),
		};
	}, [
		is_invoice_error,
		is_kol,
		is_return_partial,
		has_price,
		order_type,
		list_source,
		erp_status,
		invoice_exported,
		order_status,
		warehouse_status,
		verify_status,
		store_id,
		to_date,
		invoice_cancel,
		page,
		limit,
		payment_method,
		object_type,
		keywordType,
		connector_channel_code,
		cost_price,
		is_old_order,
		from_date,
		keyword,
		time_type,
		abnormal,
		is_lower_cost_price,
		params.is_old_order,
		list_sme_warehouse_id,
		sub_tab,
		inv_reference_type,
		need_export,
		need_adjust,
		need_replace,
		params.erp_provider_connected_id,
		sale_document_origin_status,
		invoice_status_return_orders
	]);

	useEffect(() => {
		setIds([]);
	}, [
		is_invoice_error,
		is_kol,
		order_type,
		list_source,
		invoice_exported,
		order_status,
		warehouse_status,
		verify_status,
		store_id,
		to_date,
		invoice_cancel,
		payment_method,
		object_type,
		keywordType,
		connector_channel_code,
		cost_price,
		is_old_order,
		from_date,
		keyword,
		time_type,
		abnormal,
		is_lower_cost_price,
		params.is_old_order,
		list_sme_warehouse_id,
		inv_reference_type,
		need_export,
		need_adjust,
		need_replace,
		invoice_status_return_orders,
		sale_document_origin_status
	]);

	let whereConditionPayments = useMemo(() => {
		return {
			...(from_date ? { from_date: from_date } : {}),
			...(to_date ? { to_date: to_date } : {}),
			...(object_type ? { object_type: object_type } : {}),
			...(connector_channel_code ? { connector_channel_code: [...connector_channel_code] } : {}),
			...time_type,
			...is_old_order,
		};
	}, [from_date, to_date, connector_channel_code, object_type, time_type, is_old_order]);

	const { data, loading: loadingListFinanceOrder, error, refetch: refetchListFinanceOrder } = useQuery(query_getListFinanceOrder, {
		variables: {
			...whereCondition,
			...is_refund
		},
		fetchPolicy: "cache-and-network",
	});

	const { data: stores_channels, loadingGetChannel } = useQuery(query_sc_stores_basic, {
		variables: {
			context: "order",
		},
		fetchPolicy: "cache-and-network",
	});

	const { data: dataWarehouse, loadingDataWarehouse } = useQuery(query_sme_catalog_stores, {
		fetchPolicy: "network-only",
		variables: {
			where: {},
		},
	});
	const [channels, stores] = useMemo(() => {
		return [stores_channels?.op_connector_channels, stores_channels?.sc_stores];
	}, [stores_channels]);

	const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
		const channelsActive = channels?.filter((store) => {
			return {
				channelsActive: stores?.some((sa) => sa?.connector_channel_code === store?.code),
			};
		});
		let _optionsChannel =
			channelsActive?.map((_channel) => ({
				label: _channel?.name,
				logo: _channel?.logo_asset_url,
				value: _channel?.code,
			})) || [];

		let __optionsStores = stores?.flatMap((_store) => {
			const channelParams = params?.channel ? params?.channel?.split(",") : null;
			const channel = _optionsChannel?.find((cn) => cn?.value == _store?.connector_channel_code);
			if (!channelParams) {
				return {
					label: _store?.name,
					logo: channel?.logo,
					value: _store?.id,
					channel: channel?.value,
				};
			}
			if (channelParams?.includes(_store?.connector_channel_code)) {
				return {
					label: _store?.name,
					logo: channel?.logo,
					value: _store?.id,
					channel: channel?.value,
				};
			}
			return [];
		});

		let _currentChannel = !!params?.channel ? _optionsChannel?.filter((_channel) => !!_channel?.value && params?.channel?.split(",").some((_param) => _param == _channel.value)) : [];
		let _currentStores = !!params?.stores ? __optionsStores?.filter((_stores) => !!_stores?.value && params?.stores?.split(",").some((_param) => _param == _stores.value)) : [];

		return [_currentChannel, _optionsChannel, _currentStores, __optionsStores];
	}, [stores, channels, params.stores, params.channel]);

	const queryGetProductVariants = async (ids) => {
		if (ids?.length == 0) return [];

		const uniqueIds = [...new Set(ids)];
		const { data } = await client.query({
			query: query_sme_catalog_product_variant_finance,
			variables: {
				where: {
					id: { _in: uniqueIds },
				},
				limit: uniqueIds?.length,
			},
			fetchPolicy: "network-only",
		});

		return data?.sme_catalog_product_variant || [];
	};

	useMemo(async () => {
		try {
			const listOrder = data?.getListFinanceOrder?.list_order;
			const getAllSmeVariantId = listOrder?.map((list) => list?.financeOrderItem?.map((item) => item?.sme_variant_id)).flat();

			setLoading(true);
			const totalSmeItems = await queryGetProductVariants([...getAllSmeVariantId]);

			const dataList = listOrder.map((list) => {
				const financeOrderItem = list?.financeOrderItem;
				const findSmeItem = financeOrderItem?.flatMap((item) => {
					const smeVariantProduct = totalSmeItems?.find((smeVariant) => smeVariant?.id == item?.sme_variant_id);

					return {
						...smeVariantProduct,
						quantity_purchased: item?.quantity_purchased,
						is_gift: item?.is_gift,
						financeItemVariantName: item?.sme_variant_full_name,
					};
				});

				const statusOrder = ["SHIPPED", "COMPLETED", "TO_CONFIRM_RECEIVE", "CANCELLED", "PROCESSED"].includes(list?.status) ? formatMessage(STATUS_ORDER_DETAIL[list?.status]) : "";
				return {
					...list,
					statusName: statusOrder,
					productSmeItems: findSmeItem,
				};
			});

			setDataTable(dataList);

			setLoading(false);
		} catch (err) { }
	}, [data]);

	return (
		<div className="tw-flex tw-flex-col">
			<Helmet titleTemplate={formatMessage({ defaultMessage: "Đơn bán hàng" }) + " - UpS"} defaultTitle={formatMessage({ defaultMessage: "Đơn bán hàng" }) + " - UpS"}>
				<meta name="description" content={formatMessage({ defaultMessage: "Đơn bán hàng" }) + " - UpS"} />
			</Helmet>

			{dialogExportFile && <ExportFinanceOrderDialog show={dialogExportFile} params={params} status={object_type} onHide={() => setDialogExportFile(false)} />}
			<OrderFilter
				filterSectionRef={filterSectionRef}
				whereConditionPayments={whereConditionPayments}
				setTypeSearchTime={setTypeSearchTime}
				typeSearchTime={typeSearchTime}
				ids={ids}
				valueRangeTime={valueRangeTime}
				setValueRangeTime={setValueRangeTime}
				openDialogExportFile={() => setDialogExportFile(true)}
				setIds={setIds}
				whereCondition={whereCondition}
				refetchListFinanceOrder={refetchListFinanceOrder}
				storesAndChannel={{ loadingGetChannel, currentChannels, channelsActive, currentStores, optionsStores }}
				totalPaidPrice={data?.getListFinanceOrder?.total_paid_price}
				dataWarehouse={dataWarehouse}
				loadingDataWarehouse={loadingDataWarehouse}
				loading={loading}
			/>
			<FinanceOrderTable
				ids={ids}
				dataCount={data?.getListFinanceOrder?.total_for_paging}
				setIds={setIds}
				data={dataTable}
				loadingListFinanceOrder={loadingListFinanceOrder}
				loading={loading}
				error={error}
				channels={stores_channels?.op_connector_channels}
				sc_stores={stores_channels?.sc_stores}
				refetch={refetchListFinanceOrder}
				page={page}
				limit={limit}
				stickyHeaderTop={60 + filterSectionHeight}
			/>
			<div
				id="kt_scrolltop1"
				className="scrolltop"
				style={{ bottom: 80 }}
				onClick={() => {
					window.scrollTo({
						letf: 0,
						top: document.body.scrollHeight,
						behavior: "smooth",
					});
				}}
			>
				<span className="svg-icon">
					<SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={" "}></SVG>
				</span>
			</div>
		</div>
	);
});

export const actionKeys = {
	finance_order_manage_view: {
		router: "/finance/manage-finance-order",
		actions: [
			"sc_stores",
			"op_connector_channels",
			"getListFinanceOrder",
			"cfGetTemplateExport",
			"cfExportFinanceOrderAggregate",
			"getListFinanceOrderPaymentMethod",
			"reloadFinanceOrderCostPrice",
			"cfGetJobTrackingExport",
			"cfExportFinanceOrder",
		],
		name: "Xem danh sách bán hàng",
		group_code: "finance_sell",
		group_name: "Bán hàng",
		cate_code: "finance_service",
		cate_name: "Tài chính",
	},
	finance_order_manage_export: {
		router: "/finance/manage-finance-order",
		actions: ["createMultipleInvoice", "sc_stores", "op_connector_channels"],
		name: "Xuất hoá đơn",
		group_code: "finance_sell",
		group_name: "Bán hàng",
		cate_code: "finance_service",
		cate_name: "Tài chính",
	},
	finance_order_cost_price_process: {
		router: "/finance/manage-finance-order",
		actions: ["reloadFinanceOrderCostPrice", "getListFinanceOrder", "processFinanceOrderLowPrice"],
		name: "Xem và thao tác về giá vốn tại màn đơn bán hàng",
		group_code: "finance_sell",
		group_name: "Bán hàng",
		cate_code: "finance_service",
		cate_name: "Tài chính",
	},
	finance_order_vat_rate_reload: {
		router: "/finance/manage-finance-order",
		actions: ["reloadFinanceOrderVatRate", "getListFinanceOrder"],
		name: "Màn danh sách - Cập nhật VAT",
		group_code: "finance_sell",
		group_name: "Bán hàng",
		cate_code: "finance_service",
		cate_name: "Tài chính",
	},
};
