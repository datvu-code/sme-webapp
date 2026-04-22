import React, { useMemo, useState, useCallback, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { injectIntl } from "react-intl";
import Select from "react-select";
import { useHistory } from "react-router";
import DateRangePicker from "rsuite/DateRangePicker";
import { useMutation, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import _ from "lodash";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import mutate_cfExportFinanceOrder from "../../../../graphql/mutate_cfExportFinanceOrder";
import query_cfGetTemplateExport from "../../../../graphql/query_cfGetTemplateExport";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import query_cfExportFinanceOrderAggregate from "../../../../graphql/query_cfExportFinanceOrderAggregate";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";
import { omitBy } from "lodash";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { ORDER_STATUS, RETURN_INVOICE_TYPE, RETURN_ORDER_STATUS, SALE_DOCUMENT_STATUS, TAB_RETURN_SELL_PRODUCT, TAB_SELL_PRODUCT } from "./constants";
import { useSelector } from "react-redux";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import { ERP_STATUS } from "../../Order/OrderUIHelpers";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";

function ExportFinanceOrderDialog({ status, show, onHide, params }) {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const { addToast } = useToasts();
	const user = useSelector((state) => state.auth.user);

	const [channel, setChannel] = useState();
	const [typeExportTemplate, setTypeExportTemplate] = useState(3);
	const [store, setStore] = useState();
	const [warehouse, setWarehouse] = useState();
	const [valueRangeTime, setValueRangeTime] = useState(null);
	const [typeTime, setTypeTime] = useState("order_at");
	const [templateId, setTemplateId] = useState(null);
	const [typeExport, setTypeExport] = useState();
	const [typeOrder, setTypeOrder] = useState();
	const [verifyStatus, setVerifyStatus] = useState();
	const [statusTypeOrder, setStatusTypeOrder] = useState(null);
	const [returnCancelType, setReturnCancelType] = useState(null);
	const [returnType, setReturnType] = useState(null);
	const [priceType, setPriceType] = useState(null);
	const [listSource, setListSource] = useState([]);
	const [erpStatus, setErpStatus] = useState([]);
	const [erpProvider, setErpProvider] = useState([]);
	const [returnInvoiceStatus, setInvoiceReturnStatus] = useState([]);
	const [saleDocumentStatus, setSaleDocumentStatus] = useState(null);
	const [orderKolType, setOrderKolType] = useState(null);
	const [orderInvoiceError, setOrderInvoiceError] = useState(null);

	const configSmeId = process.env.REACT_APP_MODE == "PROD" ? [] : [];

	useMemo(() => {
		if (params?.tab == 2) {
			setTypeTime("returned_time");
		} else {
			setTypeTime("order_at");
		}
	}, [params?.tab]);

	useEffect(() => {
		if (!valueRangeTime || valueRangeTime.length !== 2) {
			setValueRangeTime([
				dayjs()
					.subtract(1, "day")
					.startOf("day")
					.toDate(),
				dayjs()
					.subtract(1, "day")
					.endOf("day")
					.toDate(),
			]);
		}
	}, [valueRangeTime]);

	const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
		fetchPolicy: "cache-and-network",
		variables: {
			context: "order",
		},
	});

    const { data: dataProviderConnected, loading: loadingProvider } = useQuery(query_prvListProviderConnected, {
        fetchPolicy: 'cache-and-network',
        variables: {
            category_code: 'sme_erp'
        }
    });

	const ERP_PROVIDERS = useMemo(() => {
	const providers = dataProviderConnected?.prvListProviderConnected?.data;
	if (!providers) return [];

	return providers.map(provider => ({
		label: provider?.provider_name,
		value: provider?.id
	}));
	}, [dataProviderConnected]);

	const { data: dataWarehouse, loading: loadingDataWarehouse } = useQuery(query_smeWarehouse, {
		variables: {
			where: {}
		},
		fetchPolicy: "cache-and-network",
	});
	
	const type = useMemo(() => {
		if (params?.tab != TAB_RETURN_SELL_PRODUCT) return { type: 1 };
		return {
			type: typeExportTemplate,
		};
	}, [params?.tab, typeExportTemplate]);

	const { data: dataTemplateExport, loading: loadingGetTemplateExport } = useQuery(query_cfGetTemplateExport, {
		variables: {
			...type,
			status: 1,
		},
		fetchPolicy: "cache-and-network",
	});

	const optionsSearchByTimes = [
		{
			value: "order_at",
			label: formatMessage({ defaultMessage: "Thời gian đặt hàng" }),
		},
		{
			value: "completed_at",
			label: formatMessage({ defaultMessage: "Ngày hoàn thành" }),
		},
		{
			value: "received_at",
			label: formatMessage({ defaultMessage: "Thời gian giao cho người mua" }),
		},
		{
			value: "wh_exported_at",
			label: formatMessage({ defaultMessage: "Thời gian xuất kho" }),
		},
		{
			value: "payout_time",
			label: formatMessage({ defaultMessage: "Thời gian quyết toán" }),
		},
		{
			value: "shipped_at",
			label: formatMessage({ defaultMessage: "Thời gian giao hàng cho ĐVVC" }),
		},
	];

	const optionsTypeExportTemplate = [
		{ value: 3, label: "Trả lại hàng bán" },
		{ value: 4, label: "Mẫu chuyển kho nội bộ" },
	];

	const optionsSearchByTimesReturnOrder = [
		{
			value: "order_at",
			label: formatMessage({ defaultMessage: "Thời gian phát sinh đơn hàng" }),
		},
		{
			value: "returned_time",
			label: formatMessage({ defaultMessage: "Tạo đơn trả hàng bán" }),
		},
		{
			value: "wh_imported_at",
			label: formatMessage({ defaultMessage: "Thời gian nhập kho" }),
		},
		{
			value: "reverse_request_time",
			label: formatMessage({ defaultMessage: "Thời gian yêu cầu hoàn" }),
		},
		{
			value: "shipped_at",
			label: formatMessage({ defaultMessage: "Thời gian bàn giao ĐVVC" }),
		},
	];

	const optionsTimes = params?.tab != 2 ? optionsSearchByTimes : optionsSearchByTimesReturnOrder;

	const OPTION_SOURCE = [
		{
			value: "platform",
			label: formatMessage({ defaultMessage: "Đơn từ sàn" }),
		},
		{
			value: "manual",
			label: formatMessage({ defaultMessage: "Đơn thủ công" }),
		},
		{
			value: "pos",
			label: formatMessage({ defaultMessage: "Đơn hàng POS" }),
		},
	];

	const optionsTemplate = [
		{
			value: null,
			label: formatMessage({ defaultMessage: "Mẫu thông tin cơ bản" }),
		},
	];

	const optionsTypeExport = [
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Chưa xuất hóa đơn" }),
		},
		{
			value: 2,
			label: formatMessage({ defaultMessage: "Chờ cấp mã" }),
		},
		{
			value: 3,
			label: formatMessage({ defaultMessage: "Đã cấp mã" }),
		},
		{
			value: 5,
			label: formatMessage({ defaultMessage: "Hoá đơn điều chỉnh" }),
		},
		{
			value: 7,
			label: formatMessage({ defaultMessage: "Hoá đơn thay thế" }),
		},
		{
			value: 8,
			label: formatMessage({ defaultMessage: "Hoá đơn bị từ chối" }),
		},
		{
			value: 4,
			label: formatMessage({ defaultMessage: "Đã hủy" }),
		},
		{
			value: 6,
			label: formatMessage({ defaultMessage: "Hoá đơn cần xuất" }),
		},
	];

	const optionsTypeExportBkav = [
		{
			label: formatMessage({ defaultMessage: "Hoá đơn cần xuất" }),
			value: 6,
		},
	
		{
			label: formatMessage({ defaultMessage: "Hoá đơn cần điều chỉnh" }),
			value: 9,
		},
		{
			label: formatMessage({ defaultMessage: "Hoá đơn cần thay thế" }),
			value: 10,
		},
		{
			label: formatMessage({ defaultMessage: "Chờ cấp mã" }),
			value: 2,
		},
		{
			label: formatMessage({ defaultMessage: "Đã cấp mã" }),
			value: 3,
		},
		{
			label: formatMessage({ defaultMessage: "Hoá đơn điều chỉnh" }),
			value: 5,
		},
		{
			label: formatMessage({ defaultMessage: "Hoá đơn thay thế" }),
			value: 7,
		},
		{
			label: formatMessage({ defaultMessage: "Hoá đơn bị từ chối" }),
			value: 8,
		},
		{
			label: formatMessage({ defaultMessage: "Đã huỷ" }),
			value: 4,
		},
	];

	const optionsTypeOrder = [
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Đơn không có thay đổi" }),
		},
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn có thay đổi" }),
		},
	];

	const optionsVerifyStatus = [
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn chưa đối soát" }),
		},
		{
			value: 2,
			label: formatMessage({ defaultMessage: "Đơn thành công sau đối soát" }),
		},
		{
			value: 3,
			label: formatMessage({ defaultMessage: "Đơn lỗi sau đối soát" }),
		},
	];

	const optionsStatusTypeOrder = [
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Đơn hàng thường" }),
		},
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn phát sinh hoàn trả" }),
		},
	];

	const optionsReturnCancelOrder = [
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn hoàn" }),
		},
		{
			value: 2,
			label: formatMessage({ defaultMessage: "Đơn hủy bất thường" }),
		},
	];
	const optionsReturnOrder = [
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn hoàn một phần" }),
		},
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Đơn hoàn toàn phần" }),
		},
	];

	const optionsPrice = [
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Tổng giá trị đơn > 0" }),
		},
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Tổng giá trị đơn = 0" }),
		},
	];

	const OPTIONS_ORDER_KOL = [
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Đơn thường" }),
		},
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đơn gửi KOC/KOL" }),
		},
	];

	const OPTIONS_INVOICE_ERROR = [
		{
			value: 0,
			label: formatMessage({ defaultMessage: "Đẩy hoá đơn thành công" }),
		},
		{
			value: 1,
			label: formatMessage({ defaultMessage: "Đẩy hoá đơn thất bại" }),
		},
	];

	useMemo(() => {
		if (!!dataTemplateExport?.cfGetTemplateExport) {
			const templates = dataTemplateExport?.cfGetTemplateExport?.map((template) => ({
				value: template?.id,
				label: template?.name,
			}));
			optionsTemplate.push(...templates);
		}
	}, [dataTemplateExport, optionsTemplate]);

	useMemo(() => {
		if (!!params?.is_old_order) {
			setValueRangeTime([
				new Date(
					dayjs()
						.subtract(156, "day")
						.startOf("day")
				),
				new Date(
					dayjs()
						.subtract(150, "day")
						.endOf("day")
				),
			]);
		} else {
			setValueRangeTime(null);
		}
	}, [params?.is_old_order]);

	const range_time = useMemo(() => {
		if (valueRangeTime) {
			let [time_from, time_to] = [
				dayjs(valueRangeTime[0])
					.startOf("minute")
					.unix(),
				dayjs(valueRangeTime[1])
					.endOf("minute")
					.unix(),
			];
			return {
				time_from,
				time_to,
			};
		}
	}, [valueRangeTime]);

	const list_store = useMemo(() => {
		if (!channel?.length && !store?.length) {
			return dataStore?.sc_stores.map((st) => {
				return {
					connector_channel_code: st?.connector_channel_code,
					name_store: st?.name,
					store_id: st?.id,
				};
			});
		} else if (channel?.length && !store?.length) {
			const channel_code = channel?.map((cn) => cn.code);
			return dataStore?.sc_stores
				?.map((st) => {
					if (channel_code?.includes(st?.connector_channel_code)) {
						return {
							connector_channel_code: st?.connector_channel_code,
							name_store: st?.name,
							store_id: st?.id,
						};
					}
				})
				.filter((e) => e);
		} else {
			return store?.map((st) => {
				return !!st
					? {
							connector_channel_code: st?.connector_channel_code,
							name_store: st?.name,
							store_id: st?.id,
					  }
					: {};
			});
		}
	}, [store, channel]);

	const list_sme_warehouse_id = useMemo(() => {
		if (!warehouse) return null;
		return warehouse?.map((wh) => +wh?.value);
	}, [warehouse]);

	const abnormal = useMemo(() => {
		if (typeOrder == 0 || typeOrder) {
			return typeOrder;
		}
		return null;
	}, [typeOrder]);

	const verify_status = useMemo(() => {
		if (verifyStatus) {
			return verifyStatus;
		}
		return null;
	}, [verifyStatus]);

	const orderType = useMemo(() => {
		if (returnCancelType) {
			return { order_type: returnCancelType };
		}
		return {};
	}, [returnCancelType]);

	const invoice_status_return_orders = useMemo(() => {
		if (returnInvoiceStatus?.length) {
			return { invoice_status_return_orders: returnInvoiceStatus?.map(item => item?.value) };
		}
		return {};
	}, [returnInvoiceStatus]);

	const sale_document_origin_status = useMemo(() => {
		if (!!saleDocumentStatus) {
			return { sale_document_origin_status: saleDocumentStatus };
		}
		return {};
	}, [saleDocumentStatus]);

	const isReturnPartial = useMemo(() => {
		if (returnType || returnType == 0) {
			return { is_return_partial: returnType };
		}
		return {};
	}, [returnType]);

	const hasPrice = useMemo(() => {
		if (priceType || priceType == 0) {
			return { has_price: priceType };
		}
		return {};
	}, [priceType]);

	const export_type = useMemo(() => {
		if (params?.tab != TAB_RETURN_SELL_PRODUCT) return {};
		return { export_type: typeExportTemplate };
	}, [params?.tab, typeExportTemplate]);

	const whereCondition = useMemo(() => {
		console.log(erpStatus?.map((item) => +item?.value))
		return {
			list_store: list_store?.map((store) => +store?.store_id),
			...(!!list_sme_warehouse_id ? { list_sme_warehouse_id: [...list_sme_warehouse_id] } : {}),
			type: status == TAB_SELL_PRODUCT ? ORDER_STATUS : RETURN_ORDER_STATUS,
			time_from: range_time?.time_from,
			time_type: typeTime,
			time_to: range_time?.time_to,
			template_id: templateId,
			abnormal: abnormal,
			verify_status: verify_status,
			...(orderKolType != null ? { is_kol: orderKolType } : {}),
			...(orderInvoiceError != null ? { is_invoice_error: orderInvoiceError } : {}),
			erp_status: erpStatus?.map((item) => +item?.value) || [],
			erp_provider_connected_id: erpProvider?.length ? erpProvider?.map((p) => +p.value) : null,
			...(params?.is_old_order
				? {
						is_old_order: 1,
				  }
				: {}),
			...(!params.is_old_order && params?.tab != 2 ? { refund: statusTypeOrder } : {}),
			...(params?.tab != 2 ? { list_source: listSource?.map((item) => item?.value) } : {}),
			...(params?.tab == 2 ? orderType : {}),
			...(params?.tab == 2 ? invoice_status_return_orders : {}),
			...(params?.tab == 2 ? sale_document_origin_status : {}),
			...export_type,
		};
	}, [orderInvoiceError, orderKolType, invoice_status_return_orders, sale_document_origin_status, list_store, verify_status, erpStatus, range_time, status, typeTime, params.is_old_order, templateId, abnormal, statusTypeOrder, list_sme_warehouse_id, listSource, orderType, export_type, erpProvider]);

	const inv_input_status = useMemo(() => {
		try {
			if (typeExport == 6) {
				return {
					inv_input_status: 2,
					inv_input_ref_status: 2,
					invoice_statuses: [1],
				};
			}
			return {
				inv_input_status: null,
				inv_input_ref_status: null,
			};
		} catch {
			return {};
		}
	}, [typeExport]);
	const inv_reference_type = useMemo(() => {
		if (!typeExport || typeExport == 4 || typeExport == 8) {
			return {
				inv_reference_type: null
			}
		} else if(typeExport == 7) {
			return {
				inv_reference_type: 1
			}
		} else if(typeExport == 5) {
			return {
				inv_reference_type: 2
			}
		} else {
			return {
				inv_reference_type: 0
			}
		}
	}, [typeExport])
	
	const invoice_exported = useMemo(() => {
		if(!typeExport) return { invoice_statuses: []}
		if (typeExport == 5 || typeExport == 7) {
			return { invoice_statuses: [2,3,7]}
		} else if (typeExport == 8) {
			return { invoice_statuses: [4]}
		} else if (typeExport == 4) {
			return { invoice_statuses: [5, 6]}
		} else if (typeExport == 1) {
			return { invoice_statuses: [1, 7]}
		}
		return {invoice_statuses: [+typeExport]}
	}, [typeExport]);

	const need_export = useMemo(() => {
		if(typeExport == 6) {
			return {
				inv_input_reference_type: 0,
				invoice_status: null,
				invoice_statuses: [1],
				inv_input_statuses: [2],
				inv_input_ref_status: null,
				inv_reference_type: null
			};
		}
	}, [typeExport])

	const need_adjust = useMemo(() => {
		if(typeExport == 9) {
			return {
				invoice_status: null,
				invoice_statuses: [3],
				inv_input_statuses: [2],
				inv_input_reference_type: 2,
				inv_reference_type: 0
			};
		}
	}, [typeExport])

	const need_replace = useMemo(() => {
		if(typeExport == 10) {
			return {
				invoice_status: null,
				invoice_statuses: [3],
				inv_input_statuses: [2],
				inv_input_reference_type: 1,
				inv_reference_type: 0
			};
		}
	}, [typeExport])
	const { data, loading } = useQuery(query_cfExportFinanceOrderAggregate, {
		variables: {
			...omitBy(whereCondition, (v) => v === null || v === undefined),
			...invoice_exported,
			...inv_reference_type,
			...inv_input_status,
			...need_export,
			...need_adjust,
			...need_replace,
			...isReturnPartial,
			...hasPrice,
			orderKolType,
			orderInvoiceError,
		},
		skip: !list_store,
		fetchPolicy: "cache-and-network",
	});

	const [cfExportFinanceOrder, { loading: loadingExport }] = useMutation(mutate_cfExportFinanceOrder, {
		variables: { 
			...omitBy(whereCondition, (v) => v === null || v === undefined), 
			...invoice_exported, 
			...inv_reference_type, 
			...inv_input_status, 
			...need_export,
			...need_adjust,
			...need_replace,
			...isReturnPartial,
			...hasPrice,
			orderKolType,
			orderInvoiceError,
		},
		onCompleted: (data) => {
			if (!!data?.cfExportFinanceOrder?.success) {
				addToast(formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng thành công" }) || formatMessage({ defaultMessage: "Thành công" }), { appearance: "success" });
				history.push(`/finance/exportfile-finance-order?type=${status}`);
				return;
			}
			addToast(data?.cfExportFinanceOrder?.message || formatMessage({ defaultMessage: "Thất bại" }), { appearance: "error" });
		},
	});

	const disabledFutureDate = useCallback(
		(date) => {
			const unixDate = dayjs(date).unix();
			const fromDate = dayjs()
				.startOf("day")
				.add(-149, "day")
				.unix();
			const toDate = !!params?.is_old_order
				? dayjs()
						.endOf("day")
						.add(-150, "day")
						.unix()
				: dayjs()
						.endOf("day")
						.unix();

			return !!params?.is_old_order ? unixDate > toDate : unixDate < fromDate || unixDate > toDate;
		},
		[params?.is_old_order]
	);

	return (
		<>
			<LoadingDialog show={loadingExport || loadingProvider} />
			<Modal size="md" show={show} dialogClassName="modal-export-income" aria-labelledby="example-modal-sizes-title-lg" centered onHide={onHide}>
				<Modal.Header style={{ justifyContent: "center", border: "none", paddingBottom: 0 }}>
					<Modal.Title>{formatMessage({ defaultMessage: "Xuất dữ liệu" })}</Modal.Title>
				</Modal.Header>
				<Modal.Body className="overlay overlay-block cursor-default">
					<p style={{ fontStyle: "italic" }}>* {formatMessage({ defaultMessage: "Thông tin được tải về dưới dạng file excel" })}</p>
					<div className="col-12">
						{params?.tab == TAB_RETURN_SELL_PRODUCT && (
							<div className="row mt-3 display-flex align-items-center ">
								<div className="col-4">{formatMessage({ defaultMessage: "Loại xuất file" })}</div>
								<div className="col-8 ml-0 pl-0">
									<Select
										options={optionsTypeExportTemplate}
										className="w-100"
										value={optionsTypeExportTemplate?.find((item) => item?.value == typeExportTemplate)}
										onChange={(value) => {
											setTypeExportTemplate(value?.value);
											setTemplateId(null);
										}}
										styles={{
											container: (styles) => ({
												...styles,
												zIndex: 9999999,
											}),
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
									/>
								</div>
							</div>
						)}
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Sàn" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									options={dataStore?.op_connector_channels?.map((_chanel) => ({ ..._chanel, label: _chanel.name, value: _chanel.code }))}
									className="w-100"
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={channel}
									isLoading={loadingStore}
									isMulti
									onChange={(value) => {
										setChannel(value);
										setStore(null);
									}}
									styles={{
										container: (styles) => ({
											...styles,
											zIndex: 9999998,
										}),
									}}
									formatOptionLabel={(option, labelMeta) => {
										return (
											<div>
												{!!option.logo_asset_url && <img src={option.logo_asset_url} style={{ width: 15, height: 15, marginRight: 4 }} />}
												{option.label}
											</div>
										);
									}}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Gian hàng" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									options={dataStore?.sc_stores
										?.filter((_store) => !channel || channel.length == 0 || channel.some((__ch) => __ch.value == _store.connector_channel_code))
										.map((_store) => ({
											..._store,
											chanel: dataStore?.op_connector_channels?.find((__ch) => __ch.code == _store.connector_channel_code),
											label: _store.name,
											value: _store.id,
										}))}
									className="w-100"
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									isMulti
									value={store}
									onChange={(value) => {
										setStore(value);
									}}
									styles={{
										container: (styles) => ({
											...styles,
											zIndex: 9999997,
										}),
									}}
									formatOptionLabel={(option, labelMeta) => {
										return (
											<div>
												{!!option.chanel?.logo_asset_url && <img src={option.chanel?.logo_asset_url} style={{ width: 15, height: 15, marginRight: 4 }} />}
												{option.label}
											</div>
										);
									}}
								/>
							</div>
						</div>

						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Kho" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									options={dataWarehouse?.smeWarehouse?.data?.map((wh) => ({ label: wh.name, value: wh.id }))}
									className="w-100"
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									loading={loadingDataWarehouse}
									isMulti
									value={warehouse}
									onChange={(value) => {
										setWarehouse(value);
									}}
									styles={{
										container: (styles) => ({
											...styles,
											zIndex: 9999996,
										}),
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>
						{params?.tab != 2 && (
							<div className="row mt-3 display-flex align-items-center">
								<div className="col-4">{formatMessage({ defaultMessage: "Nguồn phát sinh" })}</div>
								<div className="col-8 ml-0 pl-0">
									<Select
										value={listSource}
										options={OPTION_SOURCE}
										isMulti
										className="w-100 select-report-custom"
										placeholder={formatMessage({ defaultMessage: "Tất cả" })}
										isClearable
										onChange={(values) => {
											setListSource(values);
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
									/>
								</div>
							</div>
						)}

						<div className="row mt-4 display-flex align-items-center ">
							<div className="col-4 m-0 p-0">
								<Select
									options={optionsTimes}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									value={optionsTimes.find((_op) => _op.value == typeTime)}
									onChange={(value) => {
										if (!!value) {
											setTypeTime(value.value);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
							<div className="col-8 ml-0 pl-0">
								<DateRangePicker
									style={{ float: "right", width: "100%" }}
									className="date-range-export-income"
									character={" - "}
									format={"dd/MM/yyyy HH:mm"}
									value={valueRangeTime}
									placeholder={"DD/MM/YYYY HH:mm - DD/MM/YYYY HH:mm"}
									placement={"auto"}
									onChange={(values) => {
										setValueRangeTime(values);
									}}
									disabledDate={disabledFutureDate}
									size="sm"
									locale={{
										sunday: "CN",
										monday: "T2",
										tuesday: "T3",
										wednesday: "T4",
										thursday: "T5",
										friday: "T6",
										saturday: "T7",
										ok: formatMessage({ defaultMessage: "Đồng ý" }),
										today: formatMessage({ defaultMessage: "Hôm nay" }),
										yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
										hours: formatMessage({ defaultMessage: "Giờ" }),
										minutes: formatMessage({ defaultMessage: "Phút" }),
										seconds: formatMessage({ defaultMessage: "Giây" }),
										formattedMonthPattern: "MM/yyyy",
										formattedDayPattern: "dd/MM/yyyy",
										// for DateRangePicker
										last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
									}}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">
								{formatMessage({ defaultMessage: "Loại tệp dữ liệu" })}
								<TooltipWrapper note={formatMessage({ defaultMessage: "Chọn loại tệp dữ liệu theo mẫu bạn muốn xuất." })}>
									<i className="fas fa-info-circle fs-14 ml-2"></i>
								</TooltipWrapper>
							</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={optionsTemplate}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									disabled={loadingGetTemplateExport}
									value={optionsTemplate.find((_op) => _op.value == templateId)}
									onChange={({ value }) => {
										if (!!value) {
											setTemplateId(value);
										} else {
											setTemplateId(null);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>

						{params?.tab != 2 && (
							<div className="row mt-3 display-flex align-items-center ">
								<div className="col-4">{formatMessage({ defaultMessage: "Trạng thái xuất hóa đơn" })}</div>

								<div className="col-8 ml-0 pl-0">
									<Select
										options={configSmeId?.includes(user?.sme_id) ? optionsTypeExportBkav : optionsTypeExport}
										className="w-100 custom-select-order"
										style={{ padding: 0 }}
										placeholder={formatMessage({ defaultMessage: "Tất cả" })}
										disabled={loadingGetTemplateExport}
										isClearable
										value={(configSmeId?.includes(user?.sme_id) ? optionsTypeExportBkav : optionsTypeExport).find((_op) => _op?.value == typeExport) || null}
										onChange={(option) => {
											if (!!option?.value || option?.value == 0) {
												setTypeExport(option?.value);
											} else {
												setTypeExport(null);
											}
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
									/>
								</div>
							</div>
						)}
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Đơn thay đổi liên kết" })}</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={optionsTypeOrder}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={optionsTypeOrder.find((_op) => _op?.value == typeOrder) || null}
									onChange={(option) => {
										if (!!option?.value || option?.value == 0) {
											setTypeOrder(option?.value);
										} else {
											setTypeOrder(null);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>

						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Trạng thái đối soát" })}</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={optionsVerifyStatus}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={optionsVerifyStatus.find((_op) => _op?.value == verifyStatus) || null}
									onChange={(option) => {
										if (!!option?.value || option?.value == 0) {
											setVerifyStatus(option?.value);
										} else {
											setVerifyStatus(null);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>

						{params?.tab != 2 && !params?.is_old_order && (
							<div className="row mt-3 display-flex align-items-center ">
								<div className="col-4">{formatMessage({ defaultMessage: "Loại trạng thái đơn" })}</div>

								<div className="col-8 ml-0 pl-0">
									<Select
										options={optionsStatusTypeOrder}
										className="w-100 custom-select-order"
										style={{ padding: 0 }}
										placeholder={formatMessage({ defaultMessage: "Tất cả" })}
										isClearable
										value={optionsStatusTypeOrder.find((_op) => _op?.value == statusTypeOrder) || null}
										onChange={(option) => {
											if (!!option?.value || option?.value == 0) {
												setStatusTypeOrder(option?.value);
											} else {
												setStatusTypeOrder(null);
											}
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
									/>
								</div>
							</div>
						)}

						{params?.tab == 2 && (
							<div className="row mt-3 display-flex align-items-center ">
								<div className="col-4">{formatMessage({ defaultMessage: "Loại đơn" })}</div>

								<div className="col-8 ml-0 pl-0">
									<Select
										options={optionsReturnCancelOrder}
										className="w-100 custom-select-order"
										style={{ padding: 0 }}
										placeholder={formatMessage({ defaultMessage: "Tất cả" })}
										isClearable
										value={optionsReturnCancelOrder.find((_op) => _op?.value == returnCancelType) || null}
										onChange={(option) => {
											if (!!option?.value || option?.value == 0) {
												setReturnCancelType(option?.value);
											} else {
												setReturnCancelType(null);
											}
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
									/>
								</div>
							</div>
						)}
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Loại đơn hoàn" })}</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={optionsReturnOrder}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={optionsReturnOrder.find((_op) => _op?.value == returnType) || null}
									onChange={(option) => {
										if (!!option?.value || option?.value == 0) {
											setReturnType(option?.value);
										} else {
											setReturnType(null);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">{formatMessage({ defaultMessage: "Giá trị đơn hàng" })}</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={optionsPrice}
									className="w-100 custom-select-order"
									style={{ padding: 0 }}
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={optionsPrice.find((_op) => _op?.value == priceType) || null}
									onChange={(option) => {
										if (!!option?.value || option?.value == 0) {
											setPriceType(option?.value);
										} else {
											setPriceType(null);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center">
							<div className="col-4">{formatMessage({ defaultMessage: "Trạng thái đẩy sang ERP" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									value={erpStatus}
									options={ERP_STATUS}
									isMulti
									className="w-100 "
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									onChange={(values) => {
										console.log(values)
										setErpStatus(values || []);
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>

						{/* Phần mềm ERP */}
						<div className="row mt-3 display-flex align-items-center">
							<div className="col-4">{formatMessage({ defaultMessage: "Phần mềm ERP" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									value={erpProvider}
									options={ERP_PROVIDERS}
									isMulti
									className="w-100 "
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									onChange={(selected) => setErpProvider(selected || [])}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
						</div>

						<div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">
								{formatMessage({ defaultMessage: "Loại đơn hàng" })}
							</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={OPTIONS_ORDER_KOL}
									className="w-100 custom-select-order"
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={OPTIONS_ORDER_KOL.find(op => op?.value == orderKolType) || null}
									onChange={(option) => {
										if (option?.value === 0 || option?.value === 1) {
											setOrderKolType(option?.value);
										} else {
											setOrderKolType(null);
										}
									}}
									formatOptionLabel={(option) => <div>{option?.label}</div>}
								/>
							</div>
						</div>

						{params?.tab != 2 && <div className="row mt-3 display-flex align-items-center ">
							<div className="col-4">
								{formatMessage({ defaultMessage: "Kết quả đẩy hoá đơn" })}
							</div>

							<div className="col-8 ml-0 pl-0">
								<Select
									options={OPTIONS_INVOICE_ERROR}
									className="w-100 custom-select-order"
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									value={OPTIONS_INVOICE_ERROR.find(op => op?.value == orderInvoiceError) || null}
									onChange={(option) => {
										if (option?.value === 0 || option?.value === 1) {
											setOrderInvoiceError(option?.value);
										} else {
											setOrderInvoiceError(null);
										}
									}}
									formatOptionLabel={(option) => <div>{option?.label}</div>}
								/>
							</div>
						</div>}
						{params?.tab == 2 && (<div className="row mt-3 display-flex align-items-center">
							<div className="col-4">{formatMessage({ defaultMessage: "Trạng thái hoá đơn" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									value={returnInvoiceStatus}
									options={RETURN_INVOICE_TYPE}
									isMulti
									className="w-100 "
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									onChange={(selected) => setInvoiceReturnStatus(selected || [])}
								/>
							</div>
						</div>)}

						{params?.tab == 2 && (<div className="row mt-3 display-flex align-items-center">
							<div className="col-4">{formatMessage({ defaultMessage: "Trạng thái đẩy dữ liệu chứng từ bán hàng gốc" })}</div>
							<div className="col-8 ml-0 pl-0">
								<Select
									value={SALE_DOCUMENT_STATUS?.find(opt => opt?.value == saleDocumentStatus) || null}
									options={SALE_DOCUMENT_STATUS}
									className="w-100 "
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									isClearable
									onChange={(selected) => {
										if (!!selected?.value) {
											setSaleDocumentStatus(selected?.value)
										} else {
											setSaleDocumentStatus(null)
										}
									}}
								/>
							</div>
						</div>)}

						{!!(valueRangeTime) ? (
							<div className="row mt-4 display-flex align-items-center ">
								<div className="col-4">{formatMessage({ defaultMessage: "Số lượng đơn hàng" })}</div>
								<div className="col-8">
									<strong>{!data?.cfExportFinanceOrderAggregate ? <span className="ml-3 mr-6 spinner spinner-primary"></span> : data?.cfExportFinanceOrderAggregate?.count || 0}</strong>{" "}
									{formatMessage({ defaultMessage: "đơn" })}
								</div>
							</div>
						) : null}
					</div>
				</Modal.Body>
				<Modal.Footer className="form" style={{ borderTop: "none", justifyContent: "center", paddingTop: 0 }}>
					<div className="form-group">
						<button type="button" onClick={onHide} className="btn btn-light btn-elevate mr-3" style={{ width: 100 }}>
							{formatMessage({ defaultMessage: "Đóng" })}
						</button>
						<button
							type="button"
							className="btn btn-primary btn-elevate"
							style={{ width: 100 }}
							disabled={!data?.cfExportFinanceOrderAggregate?.count}
							onClick={async () => await cfExportFinanceOrder()}
						>
							{formatMessage({ defaultMessage: "Xác nhận" })}
						</button>
					</div>
				</Modal.Footer>
			</Modal>
		</>
	);
}

export default injectIntl(ExportFinanceOrderDialog);
