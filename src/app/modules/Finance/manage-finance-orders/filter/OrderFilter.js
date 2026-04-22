import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Dropdown, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import Select from "react-select";
import queryString from "querystring";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import _, { findIndex, omit } from "lodash";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { HistoryRounded } from "@material-ui/icons";
import DrawerModal from "../../../../../components/DrawerModal";
import OrderFilterDrawer from "./OrderFilterDrawer";
import mutate_reloadFinanceOrderCostPrice from "../../../../../graphql/mutate_reloadFinanceOrderCostPrice";
import mutate_createMultipleInvoice from "../../../../../graphql/mutate_createMultipleInvoice";
import mutate_reloadFinanceOrderVatRate from "../../../../../graphql/mutate_reloadFinanceOrderVatRate";
import { useIntl } from "react-intl";
import { useMutation, useQuery } from "@apollo/client";
import { TooltipWrapper } from "../../payment-reconciliation/common/TooltipWrapper";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { INVOICE_ERROR_OPTIONS, ORDER_KOL_TYPE, CHILD_TAB, CHILD_TAB_RETURN_ORDER, CHILD_TAB_WITH_BKAV, MAX_NUM, OPTIONS_SOURCE_ORDER, RETURN_INVOICE_TYPE, SALE_DOCUMENT_STATUS, TAB_SELL_PRODUCT } from "../constants";
import ResultsDialog from "../dialogs/resultsDialog";
import makeAnimated from "react-select/animated";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { formatNumberToCurrency } from "../../../../../utils";
import { OPTIONS_ORDER, PRICE_IN_ORDER_OPTION, ORDER_STATUS_TYPE, RETURN_CANCEL_TYPE, ERP_STATUS, RETURN_TYPE, PRICE_TYPE } from "../../../Order/OrderUIHelpers";
import ModalConfirm from "../dialogs/ModalConfirm";
import mutate_updateInVCToExported from "../../../../../graphql/mutate_updateInVCToExported";
import ModalResult from "../dialogs/ModalResult";
import mutate_deleteMultipleInvoice from "../../../../../graphql/mutate_deleteMultipleInvoice";
import Tab from "../../../../../ui/common/Tab";
import ModalResultCancel from "../dialogs/ModalResultCancel";
import mutate_cancelMultipleInvoice from "../../../../../graphql/mutate_cancelMultipleInvoice";
import mutate_triggerRetrySyncStatusInvoice from "../../../../../graphql/mutate_triggerRetrySyncStatusInvoice";
import ModalTriggerRetrySyncStatusInvoice from "../dialogs/ModalTriggerRetrySyncStatusInvoice";
import ModalProgress from "../dialogs/ModalProgress";
import mutate_fniRecreateMultipleInvoice from "../../../../../graphql/mutate_fniRecreateMultipleInvoice";
import OrderCount from "./OrderCount";
import { useSelector } from "react-redux";
import mutate_replacementMultipleInvoice from "../../../../../graphql/mutate_replacementMultipleInvoice";
import mutate_adjustmentMultipleInvoice from "../../../../../graphql/mutate_adjustmentMultipleInvoice";
import query_cfCountAutoExportInvoiceByDay from "../../../../../graphql/query_cfCountAutoExportInvoiceByDay";
import mutate_reReplacementMultipleInvoice from "../../../../../graphql/mutate_reReplacementMultipleInvoice";
import mutate_cfSendFinanceOrderToERP from "../../../../../graphql/mutate_cfSendFinanceOrderToERP";
import query_prvListProviderConnected from "../../../../../graphql/query_prvListProviderConnected";
import query_prvListProvider from '../../../../../graphql/query_prvListProvider';
import ModalSelectErp from "../dialogs/ModalSelectErp";
import ModalUploadFile from "../dialogs/ModalUploadFile";
import Card from '../../../../../ui/common/Card';
import Button from "@/ui/common/Button";
import DropdownWrapper from "../../../../../ui/common/Dropdown";
import { Alert, ReSelectStandalone } from "@/ui/common";

const OrderFilter = memo(
	({
		filterSectionRef,
		storesAndChannel,
		whereConditionPayments,
		valueRangeTime,
		setValueRangeTime,
		ids,
		setIds,
		refetchListFinanceOrder,
		openDialogExportFile,
		totalPaidPrice,
		dataWarehouse,
		loadingDataWarehouse,
		whereCondition,
	}) => {
		const location = useLocation();
		const history = useHistory();
		const { formatMessage } = useIntl();
		const { addToast } = useToasts();
		const animatedComponents = makeAnimated();
		const params = queryString.parse(location.search.slice(1, 100000));
		const user = useSelector((state) => state.auth.user);
		const [isOpenDrawer, setOpenDrawer] = useState(false);

		const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), [setOpenDrawer]);
		const [search, setSearch] = useState(params?.q || "");
		const [searchType, setSearchType] = useState(1);
		const [result, setResult] = useState(null);
		const [showConfirm, setShowConfirm] = useState(false);
		const [showProgress, setShowProgress] = useState(false);
		const [showModalTrigger, setShowModalTrigger] = useState(false);
		const [dataResult, setDataResult] = useState(null);
		const [dataResultCancel, setDataResultCancel] = useState(null);
		const [typeUpdate, setTypeUpdate] = useState(null);
		const [statusOrder, setStatusOrder] = useState(null);

		const [showSelectErpModal, setShowSelectErpModal] = useState(false);
		const [selectedErpName, setSelectedErpName] = useState("");
		const [showUploadFile, setShowUploadFile] = useState(false)

		const { loadingGetChannel, currentChannels, channelsActive, currentStores, optionsStores } = storesAndChannel ?? {};

		const disabledFutureDate = useCallback(
			(date) => {
				const unixDate = dayjs(date).startOf('day').unix();
				const fromDate = dayjs()
					.startOf("day")
					.add(-149, "day")
					.unix();
				const toDate = dayjs()
					.endOf("day")
					.unix();

				return !!params?.is_old_order ? unixDate >= fromDate : (unixDate < fromDate || unixDate > toDate);
			},
			[params?.is_old_order]
		);
		console.log(params?.is_old_order)
		useEffect(() => {
			setSearch(params.q);
		}, [params.q]);

		useEffect(() => {
			setSearchType(params.search_type || 1);
		}, [params.search_type]);

		const placeholderInput = useMemo(() => {
			return searchType == 1 ? formatMessage({ defaultMessage: "Tìm chứng từ" }) : formatMessage({ defaultMessage: "Tìm đơn hàng" });
		}, [searchType]);

		const checkedFilterBoxOrders = useMemo(() => {
			const KEYS_IN_BOX_SEARCH = ["capital_price_status", "payments", "warehouse_status", "order_type", "is_lower_cost_price", "order_status_type"];

			let checked = KEYS_IN_BOX_SEARCH?.some((_key) => _key in params);

			return checked;
		}, [location.search]);

		const OPTIONS_WAREHOUSE_STATUS = [
			{
				value: 2,
				label: formatMessage({ defaultMessage: "Đã xuất kho" }),
			},
			{
				value: 1,
				label: formatMessage({ defaultMessage: "Đã nhập kho" }),
			},
			{
				value: 3,
				label: formatMessage({ defaultMessage: "Chưa nhập kho" }),
			},
		];

		const OPTIONS_ORDERS_STATUS = [
			{
				value: 1,
				label: formatMessage({ defaultMessage: "Đơn hàng thường" }),
			},
			{
				value: 2,
				label: formatMessage({ defaultMessage: "Đơn hàng phát sinh hoàn trả" }),
			},
		];

		const OPTIONS_VERIFY_STATUS = [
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

		const STATUS_ORDER_FIlTER_DRAWER = [
			{
				value: "SHIPPED",
				label: formatMessage({ defaultMessage: "Đã giao cho ĐVVC" }),
			},
			{
				value: "COMPLETED",
				label: formatMessage({ defaultMessage: "Hoàn thành" }),
			},
			{
				value: "TO_CONFIRM_RECEIVE",
				label: formatMessage({ defaultMessage: "Đã giao cho người mua" }),
			},
			{
				value: "CANCELLED",
				label: formatMessage({ defaultMessage: "Hủy" }),
			},
		];

		const CAPITAL_PRICE_STATUS = [
			{
				value: 1,
				label: formatMessage({ defaultMessage: "Giá vốn = 0" }),
			},
			{
				value: 2,
				label: formatMessage({ defaultMessage: "Giá vốn > 0" }),
			},
		];

		const optionsSearch = [
			{
				value: 1,
				label: formatMessage({ defaultMessage: "Số chứng từ" }),
			},
			{
				value: 2,
				label: formatMessage({ defaultMessage: "Mã đơn hàng" }),
			},
			{
				value: 3,
				label: formatMessage({ defaultMessage: "SKU hàng hóa" }),
			},
			{
				value: 4,
				label: formatMessage({ defaultMessage: "Mã tra cứu hoá đơn" }),
			},
			{
				value: 5,
				label: formatMessage({ defaultMessage: "Số hoá đơn" }),
			},
		];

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

		const optionsWarehouse = useMemo(() => {
			if (!dataWarehouse?.smeWarehouse?.data) return [];
			return dataWarehouse?.smeWarehouse?.data?.map((wh) => {
				return {
					label: wh?.name,
					value: wh?.id,
				};
			});
		}, [dataWarehouse]);

		let currentWh = useMemo(() => {
			return !!params?.warehouses ? optionsWarehouse?.filter((wh) => !!wh?.value && params?.warehouses?.split(",").some((_param) => _param == wh.value)) : [];
		}, [params?.warehouses, optionsWarehouse]);

		useMemo(() => {
			if (!params?.gt || !params?.lt) return;

			let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
			setValueRangeTime(rangeTimeConvert);
		}, [params?.gt, params?.lt]);

		useMemo(() => {
			if (!params?.refund) {
				setStatusOrder(null);
			} else {
				setStatusOrder(params?.refund);
			}
		}, [params?.refund]);

		const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
			fetchPolicy: "cache-and-network",
			variables: {
				category_code: 'sme_erp'
			}
		});

		const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, { fetchPolicy: "cache-and-network" });

		const { data: dataCount, loading: loadingDataCount } = useQuery(query_cfCountAutoExportInvoiceByDay, {
			variables: {
				from_date: dayjs().format("YYYY-MM-DD"),
				to_date: dayjs().format("YYYY-MM-DD"),
			},
			fetchPolicy: "cache-and-network",
		});

		const { data: dataListProvider, loading: loadingDataListProvider } = useQuery(query_prvListProvider, {
			variables: {
				list_status: [1],
				list_category_code: ["sme_erp"]
			},
			fetchPolicy: "cache-and-network",
		});

		const filterBlock = useMemo(() => {
			let parseParamsCapitalPriceStatus = params?.capital_price_status;
			let blockCapitalPriceStatus = CAPITAL_PRICE_STATUS?.find((_option) => parseParamsCapitalPriceStatus == _option?.value);

			let blockWarehouseStatus = OPTIONS_WAREHOUSE_STATUS?.find((status) => status?.value == params?.warehouse_status);
			let blockVerifyStatus = OPTIONS_VERIFY_STATUS?.find((status) => status?.value == params?.verify_status);
			let blockOrderStatus = STATUS_ORDER_FIlTER_DRAWER?.find((status) => status?.value == params?.order_status);
			let blockOrderType = OPTIONS_ORDER?.find((type) => type?.value == params?.order_type);
			let blockOrderStatusType = ORDER_STATUS_TYPE?.find((type) => type?.value == params?.order_status_type);
			let blockPriceInOrderType = PRICE_IN_ORDER_OPTION?.find((type) => type?.value == params?.is_lower_cost_price);
			let blockReturnCancelType = RETURN_CANCEL_TYPE?.find((type) => type?.value == params?.return_cancel_type);
			let blockReturnType = RETURN_TYPE?.find((type) => type?.value == params?.return_type);
			let blockPriceType = PRICE_TYPE?.find((type) => type?.value == params?.price_type);
			let blockSaleDocumentStatus = SALE_DOCUMENT_STATUS?.find((type) => type?.value == params?.sale_document_origin_status);

			const blockListSource = OPTIONS_SOURCE_ORDER?.filter((_option) => params?.list_source?.split(",")?.some((param) => param == _option?.value));
			const blockErpStatus = ERP_STATUS?.filter((_option) => params?.erp_status?.split(",")?.some((param) => param == _option?.value));
			const blockInvoiceStatus = RETURN_INVOICE_TYPE?.filter((_option) => params?.invoice_status_return_orders?.split(",")?.some((param) => param == _option?.value));
			const blockKol = ORDER_KOL_TYPE?.find((type) => type?.value == params?.is_kol);
			const blockInvoiceError = INVOICE_ERROR_OPTIONS?.find((type) => type?.value == params?.is_invoice_error);

			const blockErpProvider = (params?.erp_provider_connected_id
				? (dataProviderConnected?.prvListProviderConnected?.data || []).filter((provider) =>
					params?.erp_provider_connected_id
						?.split(',')
						?.some(
							(param) =>
								param == provider?.id
						)
				)
				: []
			);

			let blockPayments = params?.payments;
			return (
				<div className="d-flex flex-wrap tw-mt-2" style={{ gap: 10 }}>
					{blockCapitalPriceStatus && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
						>
							<span>{`${formatMessage({ defaultMessage: "Giá vốn" })}: ${blockCapitalPriceStatus?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "capital_price_status") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockKol && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>
								{`${formatMessage({ defaultMessage: "Loại đơn hàng" })}: ${blockKol?.label}`}
							</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "is_kol") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockInvoiceError && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>
								{`${formatMessage({ defaultMessage: "Kết quả đẩy hoá đơn" })}: ${blockInvoiceError?.label}`}
							</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "is_invoice_error") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockPayments?.length > 0 && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({ defaultMessage: "Hình thức thanh toán" })}: ${blockPayments}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "payments") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockWarehouseStatus && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({ defaultMessage: "Tình trạng kho" })}: ${blockWarehouseStatus?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "warehouse_status") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockVerifyStatus && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({ defaultMessage: "Trạng thái đối soát" })}: ${blockVerifyStatus?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "verify_status") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockOrderStatus && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Trạng thái đơn",
							})}: ${blockOrderStatus?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_status") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockReturnCancelType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Loại đơn",
							})}: ${blockReturnCancelType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "return_cancel_type") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockReturnType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Loại đơn hoàn",
							})}: ${blockReturnType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "return_type") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockPriceType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Giá trị đơn hàng",
							})}: ${blockPriceType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "price_type") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockOrderType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Đơn thay đổi liên kết",
							})}: ${blockOrderType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_type") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockOrderStatusType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Loại trạng thái đơn",
							})}: ${blockOrderStatusType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_status_type") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockSaleDocumentStatus && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Trạng thái đẩy dữ liệu chứng từ bán hàng gốc",
							})}: ${blockSaleDocumentStatus?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "sale_document_origin_status") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockPriceInOrderType && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Giá vốn trong đơn",
							})}: ${blockPriceInOrderType?.label}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "is_lower_cost_price") })}`.replaceAll("%2C", ","));
								}}
							/>
						</span>
					)}

					{blockListSource?.length > 0 && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Nguồn phát sinh",
							})}: ${_.map(blockListSource, (item) => formatMessage(item.label))?.join(", ")}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(
										`${location.pathname}?${queryString.stringify({
											..._.omit(params, "list_source"),
										})}`.replaceAll("%2C", ",")
									);
								}}
							/>
						</span>
					)}
					{blockErpStatus?.length > 0 && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Trạng thái đẩy sang ERP",
							})}: ${_.map(blockErpStatus, (item) => item.label)?.join(", ")}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(
										`${location.pathname}?${queryString.stringify({
											..._.omit(params, "erp_status"),
										})}`.replaceAll("%2C", ",")
									);
								}}
							/>
						</span>
					)}

					{blockInvoiceStatus?.length > 0 && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Trạng thái hoá đơn",
							})}: ${_.map(blockInvoiceStatus, (item) => item.label)?.join(", ")}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(
										`${location.pathname}?${queryString.stringify({
											..._.omit(params, "invoice_status_return_orders"),
										})}`.replaceAll("%2C", ",")
									);
								}}
							/>
						</span>
					)}

					{blockErpProvider?.length > 0 && (
						<span
							className="py-2 px-4 d-flex justify-content-between align-items-center"
							style={{
								border: "1px solid #ff6d49",
								borderRadius: 20,
								background: "rgba(255,109,73, .1)",
							}}
						>
							<span>{`${formatMessage({
								defaultMessage: "Phần mềm ERP",
							})}: ${_.map(blockErpProvider, (item) => item.provider_name)?.join(", ")}`}</span>
							<i
								className="fas fa-times icon-md ml-4"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(
										`${location.pathname}?${queryString.stringify({
											..._.omit(params, "erp_provider_connected_id"),
										})}`.replaceAll("%2C", ",")
									);
								}}
							/>
						</span>
					)}
				</div>
			);
		}, [location?.search, dataStore, dataProviderConnected]);

		const tabs = [
			{ title: formatMessage({ defaultMessage: "Bán hàng" }), key: 1 },
			{ title: formatMessage({ defaultMessage: "Trả lại hàng bán" }), key: 2 },
		];

		const tab_type = params?.tab ? params?.tab : 1;

		// ==================================== mutate ==========================================

		const [reloadFinanceOrderCostPrice, { loading: loadingReloadFinance }] = useMutation(mutate_reloadFinanceOrderCostPrice, { refetchQueries: ["getListFinanceOrder"] });

		const [createMultipleInvoice] = useMutation(mutate_createMultipleInvoice);

		const [replacementMultipleInvoice] = useMutation(mutate_replacementMultipleInvoice);

		const [cfSendFinanceOrderToERP] = useMutation(mutate_cfSendFinanceOrderToERP);

		const [reReplacementMultipleInvoice] = useMutation(mutate_reReplacementMultipleInvoice);

		const [adjustmentMultipleInvoice] = useMutation(mutate_adjustmentMultipleInvoice);

		const [fniRecreateMultipleInvoice] = useMutation(mutate_fniRecreateMultipleInvoice);

		const [reloadFinanceOrderVatRate, { loading: loadingReloadFinanceOrderVatRate }] = useMutation(mutate_reloadFinanceOrderVatRate, {
			refetchQueries: ["getListFinanceOrder", "cfCountListFinanceOrder"],
		});

		const [deleteMultipleInvoice, { loading: loadingDeleteMultipleInvoice }] = useMutation(mutate_deleteMultipleInvoice, { refetchQueries: ["getListFinanceOrder", "cfCountListFinanceOrder"] });

		const [cancelMultipleInvoice, { loading: loadingCancelMultipleInvoice }] = useMutation(mutate_cancelMultipleInvoice, { refetchQueries: ["getListFinanceOrder", "cfCountListFinanceOrder"] });

		const [updateInVCToExported, { loading: loadingUpdateInVCToExported }] = useMutation(mutate_updateInVCToExported, { refetchQueries: ["getListFinanceOrder", "cfCountListFinanceOrder"] });

		const [triggerRetrySyncStatusInvoice, { loading: loadingTriggerRetrySyncStatusInvoice }] = useMutation(mutate_triggerRetrySyncStatusInvoice);

		// ==================================== mutation ==============================

		const handleDeleteFinanceOrder = async () => {
			const { data } = await deleteMultipleInvoice({
				variables: {
					list_id: ids?.map((item) => +item?.id),
				},
			});

			if (!!data?.deleteMultipleInvoice?.success) {
				setDataResultCancel({
					total: data?.deleteMultipleInvoice?.total,
					total_error: data?.deleteMultipleInvoice?.total_error,
					errors: data?.deleteMultipleInvoice?.errors,
				});
				setIds([]);
				return;
			} else {
				addToast(data?.deleteMultipleInvoice?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
			}
		};

		const handleCancelFinanceOrder = async () => {
			const { data } = await cancelMultipleInvoice({
				variables: {
					list_id: ids?.map((item) => +item?.id),
				},
			});

			if (!!data?.cancelMultipleInvoice?.success) {
				setDataResultCancel({
					total: data?.cancelMultipleInvoice?.total,
					total_error: data?.cancelMultipleInvoice?.total_error,
					errors: data?.cancelMultipleInvoice?.errors,
				});
				setIds([]);
				return;
			} else {
				addToast(data?.cancelMultipleInvoice?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
			}
		};

		const handleReloadFinanceOrderVatRate = async () => {
			const { data } = await reloadFinanceOrderVatRate({
				variables: {
					list_finance_order_id: ids?.map((item) => item?.id),
				},
			});

			if (!!data?.reloadFinanceOrderVatRate?.success) {
				addToast(formatMessage({ defaultMessage: "Thành công" }), { appearance: "success" });
				return;
			}
			addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
		};

		async function recursiveRetryAction(ids, index = 0, type, payload = {}) {
			try {
				if (index >= ids.length) {
					refetchListFinanceOrder();
					return;
				}
				const id = ids[index];

				let retryFunction;
				let variables;

				switch (type) {
					case "createMultipleInvoice":
						retryFunction = createMultipleInvoice;
						variables = {
							list_id: [id?.id],
						};
						break;
					case "fniRecreateMultipleInvoice":
						retryFunction = fniRecreateMultipleInvoice;
						variables = {
							list_id: [id?.id],
						};
						break;
					case "replacementMultipleInvoice":
						retryFunction = replacementMultipleInvoice;
						variables = {
							list_id: [id?.id],
						};
						break;
					case "cfSendFinanceOrderToERP":
						retryFunction = cfSendFinanceOrderToERP;
						variables = {
							list_finance_order_id: [id?.id],
							...payload, // Payload sẽ chứa { erp_provider_connected_id: ... }
						};
						break;
					case "reReplacementMultipleInvoice":
						retryFunction = reReplacementMultipleInvoice;
						variables = {
							list_id: [id?.id],
						};
						break;
					case "adjustmentMultipleInvoice":
						retryFunction = adjustmentMultipleInvoice;
						variables = {
							list_id: [id?.id],
						};
						break;
					default:
						throw new Error(`Unknown type: ${type}`);
				}

				const { data } = await retryFunction({
					variables,
				});

				if (!!data?.[`${type}`]?.success) {
					if (data?.[`${type}`]?.errors?.length == 0) {
						setIds((prev) => {
							let newIds = prev?.map((item) => {
								if (item?.id == id?.id) {
									return {
										...item,
										isDone: true,
										isSuccess: true,
										message: "",
									};
								}
								return item;
							});
							return newIds;
						});
					} else {
						setIds((prev) => {
							let newIds = prev?.map((item) => {
								if (item?.id == id?.id) {
									return {
										...item,
										isDone: true,
										isSuccess: false,
										message: data?.[`${type}`]?.errors?.[0]?.message,
									};
								}
								return item;
							});
							return newIds;
						});
					}
				} else {
					const innerErrorMessage = data?.[`${type}`]?.errors?.[0]?.message;
					const outerErrorMessage = data?.[`${type}`]?.message;
					setIds((prev) => {
						let newIds = prev?.map((item) => {
							if (item?.id == id?.id) {
								return {
									...item,
									isDone: true,
									isSuccess: false,
									message: innerErrorMessage || outerErrorMessage,
								};
							}
							return item;
						});
						return newIds;
					});
				}
				recursiveRetryAction(ids, index + 1, type, payload);
			} catch (error) {
				console.log(error);
				return;
			}
		}

		const handleCreateMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "createMultipleInvoice");
			setTypeUpdate("create");
		};

		const handleReplacementMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "replacementMultipleInvoice");
			setTypeUpdate("replace");
		};

		const handlePushToErp = (selectedProvider) => {
			// selectedProvider là object từ dataListProvider.prvListProvider.data
			// Kiểm tra xem provider có kết nối (connected) không
			if (!selectedProvider || !selectedProvider?.providerConnected || selectedProvider?.providerConnected?.length === 0) {
				return;
			}

			const connected_id = selectedProvider.providerConnected[0].id;

			setShowSelectErpModal(false);
			setSelectedErpName(selectedProvider.name);
			setShowProgress(true);

			// Gửi đúng `type` và `payload`
			recursiveRetryAction(ids, 0, "cfSendFinanceOrderToERP", { erp_provider_connected_id: connected_id });
			setTypeUpdate("send"); // Giữ "send" để ModalProgress nhận diện
		};

		const handleReReplacementMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "reReplacementMultipleInvoice");
			setTypeUpdate("replace");
		};

		const handleAdjustmentMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "adjustmentMultipleInvoice");
			setTypeUpdate("adjust");
		};

		const updateCostPrice = async () => {
			const { data } = await reloadFinanceOrderCostPrice({
				variables: {
					list_finance_order_id: ids?.map((item) => item?.id),
				},
			});
			if (!!data?.reloadFinanceOrderCostPrice?.success) {
				addToast(formatMessage({ defaultMessage: "Thành công" }), { appearance: "success" });
				setIds([]);
				return;
			}
			addToast(data?.reloadFinanceOrderCostPrice?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
			return;
		};

		async function recursiveRetry(ids, index = 0) {
			try {
				if (index >= ids.length) {
					refetchListFinanceOrder();
					return;
				}
				const id = ids[index];
				let { data: dataRes } = await triggerRetrySyncStatusInvoice({
					variables: {
						finance_order_id: id?.id,
					},
				});
				if (dataRes?.triggerRetrySyncStatusInvoice?.success) {
					setIds((prev) => {
						let newIds = prev?.map((item) => {
							if (item?.id == id?.id) {
								return {
									...item,
									isLoading: false,
									isSuccess: true,
									message: "",
								};
							}
							return item;
						});
						return newIds;
					});
				} else {
					setIds((prev) => {
						let newIds = prev?.map((item) => {
							if (item?.id == id?.id) {
								return {
									...item,
									isLoading: false,
									isSuccess: false,
									message: dataRes?.triggerRetrySyncStatusInvoice?.message,
								};
							}
							return item;
						});
						return newIds;
					});
				}
				recursiveRetry(ids, index + 1);
			} catch (error) {
				console.log(error);
				return;
			}
		}
		const handleTriggerRetrySyncStatusInvoice = () => {
			setShowModalTrigger(true);
			recursiveRetry(ids);
		};

		const valueTimeType = useMemo(() => {
			if (params?.tab != 2) {
				return optionsTimes?.find((_op) => _op.value == (params?.time_type || "order_at"));
			}
			return optionsTimes?.find((_op) => _op.value == (params?.time_type || "returned_time"));
		}, [optionsTimes, params?.time_type, params?.tab]);

		const configSmeId = process.env.REACT_APP_MODE == "PROD" ? [] : [];
		return (
			<Fragment>
				<ModalSelectErp
					show={showSelectErpModal}
					onHide={() => setShowSelectErpModal(false)}
					options={dataListProvider?.prvListProvider?.data}
					onConfirm={handlePushToErp}
				/>

				{showUploadFile &&
					<ModalUploadFile
						show={showUploadFile}
						onHide={() => setShowUploadFile(false)}
					/>
				}

				{showModalTrigger && !!ids?.length && (
					<ModalTriggerRetrySyncStatusInvoice
						ids={ids}
						// onHide={() => {
						//     setIds([]);
						//     setShowModalTrigger(false);
						// }}
						onHide={() => {
							setShowModalTrigger(false);
							setResult({
								type: "retry",
								total: ids?.length,
								total_error: ids?.filter((item) => item?.isSuccess == false)?.length,
								errors: ids
									?.filter((item) => item?.isSuccess == false)
									?.map((item) => {
										return {
											code: item?.code,
											message: item?.message,
										};
									}),
							});
							setIds([]);
						}}
					/>
				)}
				<LoadingDialog show={loadingReloadFinance || loadingReloadFinanceOrderVatRate || loadingUpdateInVCToExported || loadingDeleteMultipleInvoice || loadingDataCount || loadingDataListProvider} />

				<ResultsDialog
					result={result}
					onHide={() => {
						setResult(null);
						// history.push(`/finance/manage-finance-order?${queryString.stringify({ ...params, page: 1, invoice: 1, })}`)
					}}
				/>
				{showProgress && !!ids?.length && (
					<ModalProgress
						ids={ids}
						typeUpdate={typeUpdate}
						systemName={selectedErpName}
						onHide={() => {
							setShowProgress(false);
							setResult({
								type: typeUpdate,
								system_name: typeUpdate === "send" ? selectedErpName : null,
								total: ids?.length,
								total_error: ids?.filter((item) => item?.isSuccess == false)?.length,
								errors: ids
									?.filter((item) => item?.isSuccess == false)
									?.map((item) => {
										return {
											code: item?.code,
											message: item?.message,
										};
									}),
							});
							setIds([]);
							setSelectedErpName(""); // Reset tên ERP
						}}
					/>
				)}
				{showConfirm && (
					<ModalConfirm
						show={showConfirm}
						onHide={() => {
							setShowConfirm(false);
						}}
						onConfirm={async () => {
							const { data } = await updateInVCToExported({
								variables: {
									list_id: ids?.map((item) => item?.id),
								},
							});
							if (!!data?.updateInVCToExported?.success) {
								setDataResult({
									total: data?.updateInVCToExported?.finance_order_codes_pass?.length + data?.updateInVCToExported?.finance_order_codes_error?.length,
									total_error: data?.updateInVCToExported?.finance_order_codes_error?.length,
									errors: data?.updateInVCToExported?.finance_order_codes_error,
								});
								setIds([]);
								setShowConfirm(false);
								return;
							}
						}}
					/>
				)}
				{!!dataResult && (
					<ModalResult
						result={dataResult}
						onHide={() => {
							setDataResult(null);
						}}
					/>
				)}
				{!!dataResultCancel && (
					<ModalResultCancel
						result={dataResultCancel}
						onHide={() => {
							setDataResultCancel(null);
						}}
					/>
				)}
				<DrawerModal open={isOpenDrawer} onClose={onToggleDrawer} direction="right" size={500} enableOverlay={true}>
					<OrderFilterDrawer
						CAPITAL_PRICE_STATUS={CAPITAL_PRICE_STATUS}
						isOpenDrawer={isOpenDrawer}
						onToggleDrawer={onToggleDrawer}
						STATUS_ORDER_FIlTER_DRAWER={STATUS_ORDER_FIlTER_DRAWER}
						OPTIONS_WAREHOUSE_STATUS={OPTIONS_WAREHOUSE_STATUS}
						OPTIONS_VERIFY_STATUS={OPTIONS_VERIFY_STATUS}
						dataStore={dataStore}
						whereCondition={whereConditionPayments}
					/>
				</DrawerModal>

				<Alert
					className="tw-mt-2"
					type="info"
					isNoBorder
					message={formatMessage({ defaultMessage: "Các đơn hàng có thời gian hơn 150 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa" })}
				/>

				<div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
					<Tab
						size="large"
						tabs={tabs.map((tab) => ({
							label: tab.title,
							value: tab.key,
							isActive: () => tab_type == tab.key,
							onClick: () => {
								setValueRangeTime(null);
								if (configSmeId?.includes(user.sme_id) && tab?.key == 1) {
									history.push(`${location.pathname}?${queryString.stringify({ page: 1, tab: tab?.key, invoice: 6, sub_tab: "need_update_info" })}`);
								} else {
									history.push(`${location.pathname}?${queryString.stringify({ page: 1, tab: tab?.key })}`);
								}
							},
						}))}
					/>
				</div>

				{/* <div className="d-flex align-items-center py-2 px-4 mb-4" style={{ backgroundColor: "#CFF4FC", border: "1px solid #B6EFFB", borderRadius: 4 }}>
					<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" style={{ color: "#055160" }} className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
						<path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
					</svg>
					<span className="fs-14" style={{ color: "#055160" }}>
						{formatMessage({ defaultMessage: "Các đơn hàng có thời gian hơn 150 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa." })}
					</span>
				</div> */}

				<Card>
					<div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
						<Tab
							size="large"
							tabs={[
								{ key: 1, title: formatMessage({ defaultMessage: "Trong vòng 150 ngày" }) },
								{ key: 2, title: formatMessage({ defaultMessage: "Lịch sử" }) },
							].map((tab) => ({
								label: tab.title,
								value: tab.key,
								isActive: () => (tab.key == 1 && !params?.is_old_order) || (tab.key == 2 && !!params?.is_old_order),
								onClick: () => {
									if (configSmeId?.includes(user.sme_id) && params?.tab == 1) {
										history.push(
											`${location.pathname}?${queryString.stringify({
												page: 1,
												tab: params?.tab,
												invoice: 6,
												sub_tab: "need_update_info",
												...(tab.key == 2 ? { is_old_order: 1 } : {}),
											})}`
										);
									} else {
										history.push(`${location.pathname}?${queryString.stringify({ page: 1, tab: params?.tab, ...(tab.key == 2 ? { is_old_order: 1 } : {}) })}`);
									}
								},
							}))}
						/>
					</div>

					<div className="tw-my-2 tw-mt-7">
						<div className="row">
							<div className="col-3 mr-0 pr-0">
								<ReSelectStandalone
									isFilter
									options={optionsTimes}
									className="w-100 custom-select-order tw-rounded-r-none"
									isLoading={loadingStore}
									style={{ padding: 0 }}
									value={valueTimeType}
									onChange={(value) => {
										if (!!value) {
											history.push(
												`${location.pathname}?${queryString.stringify({
													...params,
													time_type: value.value,
												})}`
											);
										}
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
								/>
							</div>
							<div className="col-3 ml-0 pl-0 tw-pr-2">
								<DateRangePicker
									style={{ float: "right", width: "100%" }}
									character={" - "}
									className="custome__style__input__date_filter"
									format={"dd/MM/yyyy HH:mm"}
									value={valueRangeTime}
									placeholder={"DD/MM/YYYY HH:mm - DD/MM/YYYY HH:mm"}
									placement={"bottomEnd"}
									disabledDate={disabledFutureDate}
									onChange={(values) => {
										let queryParams = {};
										setValueRangeTime(values);

										if (!!values) {
											let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];
											queryParams = _.omit({ ...params, gt: gtCreateTime, lt: ltCreateTime, page: 1 }, ["payments"]);
											let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
											setValueRangeTime(rangeTimeConvert);
										} else {
											queryParams = _.omit({ ...params, page: 1 }, ["payments", "gt", "lt"]);
										}
										history.push(`/finance/manage-finance-order?${queryString.stringify(queryParams)}`);
									}}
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
							<div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
								<div className="d-flex align-items-center">
									<ReSelectStandalone
										options={channelsActive}
										className="w-100 select-report-custom"
										placeholder="Chọn sàn"
										isClearable
										isMulti
										value={currentChannels}
										isLoading={loadingGetChannel}
										onChange={(values) => {
											const channelsPush = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
											history.push(`/finance/manage-finance-order?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ["stores"]))}`.replaceAll("%2C", ","));
										}}
										formatOptionLabel={(option, labelMeta) => {
											return (
												<div className="d-flex align-items-center">
													{!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
													<span>{option.label}</span>
												</div>
											);
										}}
									/>
								</div>
							</div>
							<div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
								<div className="d-flex align-items-center">
									<ReSelectStandalone
										options={optionsStores}
										className="w-100 select-report-custom"
										placeholder="Chọn gian hàng"
										isClearable
										isMulti
										value={currentStores}
										isLoading={loadingGetChannel}
										onChange={(values) => {
											const stores = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

											history.push(`/finance/manage-finance-order?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll("%2C", ","));
										}}
										formatOptionLabel={(option, labelMeta) => {
											return (
												<div className="d-flex align-items-center">
													{!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
													<span>{option.label}</span>
												</div>
											);
										}}
									/>
								</div>
							</div>
						</div>
					</div>

					<div className="row">
						<div className="col-3 pr-0" style={{ zIndex: 91 }}>
							<ReSelectStandalone
								isFilter
								options={optionsSearch}
								className="w-100 custom-select-order"
								style={{ borderRadius: 0 }}
								isLoading={loadingStore}
								value={optionsSearch.find((_op) => _op.value == searchType)}
								onChange={(value) => {
									setSearchType(value);
									if (!!value) {
										history.push(`/finance/manage-finance-order?${queryString.stringify({ ...params, page: 1, search_type: value.value })}`);
									} else {
										history.push(
											`/finance/manage-finance-order?${queryString.stringify({
												...params,
												page: 1,
												search_type: undefined,
											})}`
										);
									}
								}}
								formatOptionLabel={(option, labelMeta) => {
									return <div>{option.label}</div>;
								}}
							/>
						</div>
						<div className={`col-3 input-icon pl-0 tw-pr-2`} style={{ height: "fit-content" }}>
							<input
								type="text"
								className="form-control"
								placeholder={placeholderInput}
								style={{ height: 32, borderRadius: 0, paddingLeft: "50px", borderTopRightRadius: 4, borderBottomRightRadius: 4 }}
								onBlur={(e) => {
									if (e.target.value == search) {
										refetchListFinanceOrder();
									}
									history.push(
										`/finance/manage-finance-order?${queryString.stringify({
											...params,
											page: 1,
											q: e.target.value,
										})}`
									);
								}}
								value={search || ""}
								onChange={(e) => {
									setSearch(e.target.value);
								}}
								onKeyDown={(e) => {
									if (e.keyCode == 13) {
										if (e.target.value == search) {
											refetchListFinanceOrder();
										}
										history.push(
											`/finance/manage-finance-order?${queryString.stringify({
												...params,
												page: 1,
												q: e.target.value,
											})}`
										);
									}
								}}
							/>
							<span>
								<i className="flaticon2-search-1 icon-md ml-6"></i>
							</span>
						</div>
						<div className="col-3 tw-px-2" style={{ zIndex: 91 }}>
							<ReSelectStandalone
								options={optionsWarehouse}
								className="tw-w-full custom-select-order"
								placeholder="Chọn kho"
								isClearable
								isMulti
								value={currentWh}
								isLoading={loadingDataWarehouse}
								onChange={(values) => {
									const warehouses = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

									history.push(`/finance/manage-finance-order?${queryString.stringify({ ...params, page: 1, warehouses: warehouses })}`.replaceAll("%2C", ","));
								}}
								formatOptionLabel={(option, labelMeta) => {
									return (
										<div className="d-flex align-items-center">
											<span>{option.label}</span>
										</div>
									);
								}}
							/>
						</div>
						<div className="col-3 tw-px-2">
							<Button
								variant="secondary"
								leftIcon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings2-icon lucide-settings-2 tw-mr-2" style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "#40464D" }}>
									<path d="M14 17H5" />
									<path d="M19 7h-9" />
									<circle cx="17" cy="17" r="3" />
									<circle cx="7" cy="7" r="3" />
								</svg>
								}
								onClick={onToggleDrawer}
							>
								<span>{formatMessage({ defaultMessage: "Lọc nâng cao" })}</span>
							</Button>
							{/* <div
								className="d-flex align-items-center justify-content-between px-4 py-2"
								style={{
									color: checkedFilterBoxOrders ? "#ff6d49" : "",
									border: `1px solid ${checkedFilterBoxOrders ? "#ff6d49" : "#ebecf3"}`,
									borderRadius: 6,
									height: 40,
									cursor: "pointer",
								}}
								onClick={onToggleDrawer}
							>
								<span>{formatMessage({ defaultMessage: "Lọc đơn hàng nâng cao" })}</span>
								<span>
									<i style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "" }} className="fas fa-filter icon-md ml-6"></i>
								</span>
							</div> */}
						</div>
					</div>

					<div>{filterBlock}</div>
				</Card>

				<Card className="tw-mt-4" ref={filterSectionRef} style={{ position: "sticky", top: 60, background: "#fff", zIndex: 90 }}>
					<div className="row tw-mb-2 d-flex justify-content-between">
						<div className="col-3">
							<span>{formatMessage({ defaultMessage: "Tổng tiền thanh toán" })}: </span>
							<span style={{ color: "#FE5629" }}>{formatNumberToCurrency(totalPaidPrice)} đ</span>
						</div>
						<div className="col-4">
							<div
								style={{
									display: "flex",
									width: "fit-content",
									position: "relative",
									top: "-4px",
									marginLeft: "auto",
									alignItems: "center",
									padding: "7px",
									border: "1px solid #d9d9d9",
									borderRadius: "7px",
									cursor: "pointer",
								}}
							>
								<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M8.33341 12.9791V7.01745L12.9809 9.99828L8.33341 12.9791ZM10.0001 18.3316C8.38286 18.3316 6.92036 17.9158 5.61258 17.0841C4.30647 16.2524 3.26897 15.0797 2.50008 13.5658V16.6649H1.66675V12.1783H6.13841V13.0116H3.16675C3.81119 14.3949 4.7398 15.4886 5.95258 16.2924C7.16591 17.0963 8.51508 17.4983 10.0001 17.4983C11.6506 17.4983 13.1334 17.0052 14.4484 16.0191C15.7634 15.033 16.6631 13.7511 17.1476 12.1733L17.9709 12.3399C17.4531 14.1322 16.4595 15.5788 14.9901 16.6799C13.5206 17.7811 11.8573 18.3316 10.0001 18.3316ZM1.70841 9.16495C1.81619 8.29828 2.01175 7.52078 2.29508 6.83245C2.57841 6.14356 2.99341 5.44356 3.54008 4.73245L4.15091 5.31078C3.70647 5.89078 3.36147 6.47439 3.11591 7.06161C2.87036 7.64884 2.68064 8.34995 2.54675 9.16495H1.70841ZM5.31675 4.15995L4.73925 3.54995C5.41147 3.02439 6.12036 2.60856 6.86591 2.30245C7.61147 1.99634 8.37841 1.80856 9.16675 1.73911V2.57245C8.49064 2.64189 7.82508 2.81273 7.17008 3.08495C6.51508 3.35717 5.8973 3.7155 5.31675 4.15995ZM14.6551 4.15995C14.1495 3.73717 13.547 3.38161 12.8476 3.09328C12.1481 2.80495 11.4767 2.63106 10.8334 2.57161V1.73828C11.6251 1.81106 12.3945 2.00245 13.1417 2.31245C13.8895 2.62189 14.5923 3.03967 15.2501 3.56578L14.6551 4.15995ZM17.4267 9.16495C17.3356 8.39273 17.154 7.68884 16.8817 7.05328C16.6095 6.41773 16.2512 5.84217 15.8067 5.32661L16.4009 4.73245C16.937 5.36911 17.3601 6.06106 17.6701 6.80828C17.9801 7.5555 18.1762 8.34106 18.2584 9.16495H17.4267Z"
										fill="#FF5629"
									/>
								</svg>
								<span className="mx-2">{formatMessage({ defaultMessage: "Tổng hoá đơn đã đẩy tự động hôm nay: {count}" }, { count: dataCount?.cfCountAutoExportInvoiceByDay?.data })}</span>
							</div>
						</div>
					</div>
					<div className={`d-flex align-items-center pb-4 justify-content-between`}>
						<div className={`d-flex align-items-center justify-content-between`}>
							{!params?.is_old_order && (
								<div className="d-flex align-items-center tw-mr-4">
									{!!params?.invoice ? (
										<DropdownWrapper
											variant={"secondary"}
											toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
											toggleProps={{
												disabled: !ids?.length,
												// className: `${ids?.length ? "btn-primary" : "btn-darkk"} btn`
											}}
											options={[
												/* Chưa xuất hoá đơn || Cần xuất hoá đơn (invoice 1, 6) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: ["1", "6"].includes(params?.invoice) && ["has_vat", "not_has_vat", "need_update_info"].includes(params?.sub_tab),
												},
												{
													label: formatMessage({ defaultMessage: "Xuất hoá đơn" }),
													onClick: handleCreateMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: ["1", "6"].includes(params?.invoice) && ["has_vat", "not_has_vat", "need_update_info"].includes(params?.sub_tab),
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật VAT" }),
													onClick: handleReloadFinanceOrderVatRate,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_vat_rate_reload"],
													condition: ["1", "6"].includes(params?.invoice) && ["has_vat", "not_has_vat", "need_update_info"].includes(params?.sub_tab),
												},
												{
													label: formatMessage({ defaultMessage: "Đánh dấu đã xuất hoá đơn" }),
													onClick: () => setShowConfirm(true),
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 1 && ["has_vat", "not_has_vat", "need_update_info"].includes(params?.sub_tab),
												},
												/* Chờ cấp mã (invoice 2) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 2,
												},
												{
													label: formatMessage({ defaultMessage: "Hủy xuất hóa đơn" }),
													onClick: handleDeleteFinanceOrder,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 2,
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" }),
													onClick: handleTriggerRetrySyncStatusInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 2,
												},
												{
													label: formatMessage({ defaultMessage: "Đẩy dữ liệu lên ERP" }),
													onClick: () => setShowSelectErpModal(true),
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 2,
												},
												/* Đã cấp mã (invoice 3) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 3,
												},
												{
													label: formatMessage({ defaultMessage: "Hủy hóa đơn" }),
													onClick: handleCancelFinanceOrder,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 3,
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" }),
													onClick: handleTriggerRetrySyncStatusInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 3,
												},
												{
													label: formatMessage({ defaultMessage: "Đẩy dữ liệu lên ERP" }),
													onClick: () => setShowSelectErpModal(true),
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 3,
												},
												{
													label: formatMessage({ defaultMessage: "Điều chỉnh hoá đơn" }),
													onClick: handleAdjustmentMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 3 && params?.sub_tab == "returned" && !configSmeId?.includes(user?.sme_id),
												},
												{
													label: formatMessage({ defaultMessage: "Thay thế hoá đơn" }),
													onClick: handleReplacementMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 3 && params?.sub_tab == "returned" && !configSmeId?.includes(user?.sme_id),
												},
												/* Điều chỉnh (invoice 5, pending) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 5 && params?.sub_tab == "pending",
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" }),
													onClick: handleTriggerRetrySyncStatusInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 5 && params?.sub_tab == "pending",
												},
												/* Thay thế (invoice 7, pending) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 7 && params?.sub_tab == "pending",
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" }),
													onClick: handleTriggerRetrySyncStatusInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 7 && params?.sub_tab == "pending",
												},
												/* Thay thế (invoice 7, approved) */
												{
													label: formatMessage({ defaultMessage: "Thay thế hoá đơn" }),
													onClick: handleReReplacementMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == 7 && params?.sub_tab == "approved",
												},
												/* Bị từ chối (invoice 8) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 8,
												},
												/* Đã huỷ (invoice 4) */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == 4,
												},
												{
													label: formatMessage({ defaultMessage: "Cập nhật VAT" }),
													onClick: handleReloadFinanceOrderVatRate,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_vat_rate_reload"],
													condition: params?.invoice == 4,
												},
												/* Invoice 9 */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == "9",
												},
												{
													label: formatMessage({ defaultMessage: "Điều chỉnh hoá đơn" }),
													onClick: handleAdjustmentMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == "9",
												},
												{
													label: formatMessage({ defaultMessage: "Thay thế hoá đơn" }),
													onClick: handleReplacementMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == "9",
												},
												/* Invoice 10 */
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
													condition: params?.invoice == "10",
												},
												{
													label: formatMessage({ defaultMessage: "Điều chỉnh hoá đơn" }),
													onClick: handleAdjustmentMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == "10",
												},
												{
													label: formatMessage({ defaultMessage: "Thay thế hoá đơn" }),
													onClick: handleReplacementMultipleInvoice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
													condition: params?.invoice == "10",
												},
											]}
										/>
									) : (
										<DropdownWrapper
											variant={"secondary"}
											toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
											toggleProps={{
												// className: `${ids?.length ? "btn-primary" : "btn-darkk"} btn`,
												disabled: !ids.length
											}}
											options={[
												{
													label: <>{formatMessage({ defaultMessage: "Cập nhật giá vốn" })}<TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}><i className="fas fa-info-circle fs-14 ml-2"></i></TooltipWrapper></>,
													onClick: updateCostPrice,
													className: "mb-1 d-flex",
													authKeys: ["finance_order_cost_price_process"],
												},
												{
													label: formatMessage({ defaultMessage: "Đẩy dữ liệu lên ERP" }),
													onClick: () => setShowSelectErpModal(true),
													className: "mb-1 d-flex",
													authKeys: ["finance_order_manage_export"],
												},
											]}
										/>
									)}
								</div>
							)}
							<div style={{ fontSize: 14 }}>
								{formatMessage({ defaultMessage: "Đã chọn:" })}{' '}
								<span className={ids?.length > 0 ? 'text-primary' : ''}>
									{ids?.length}/{MAX_NUM}
								</span>
							</div>
						</div>

						<div className="d-flex justify-content-end tw-gap-2">
							<Button
								className="btn btn-primary btn-elevate w-100"
								variant="secondary"
								onClick={(e) => {
									e.preventDefault();
									openDialogExportFile();
								}}
							>
								{formatMessage({ defaultMessage: "Xuất dữ liệu" })}
							</Button>
							<Button
								className="btn btn-secondary btn-elevate px-3"
								variant="secondary"
								onClick={(e) => {
									e.preventDefault();
									history.push(`/finance/exportfile-finance-order?type=${params?.tab || TAB_SELL_PRODUCT}`);
								}}
							>
								<HistoryRounded className="w-4 h-4" />
							</Button>
						</div>
					</div>
					{params?.tab != 2 && (
						<div className="d-flex w-100 mt-2" style={{ background: "#fff", zIndex: 1, borderBottom: "none" }}>
							<div style={{ flex: 1 }}>
								<Tab
									tabs={(configSmeId?.includes(user?.sme_id) ? CHILD_TAB_WITH_BKAV : CHILD_TAB)?.map((_tab) => {
										const defaultChild = _tab.children?.find((child) => !!child?.default);
										return {
											label: (
												<>
													{formatMessage(_tab.title)}
													<span className="tw-ml-1">
														<OrderCount whereCondition={whereCondition} status={_tab.status} />
													</span>
												</>
											),
											value: _tab.status,
											isActive: () => _tab.status == (params?.invoice || ""),
											onClick: () => {
												setIds([]);
												const filteredParams = Object.fromEntries(
													Object.entries({
														...params,
														page: 1,
														invoice: _tab.status,
														sub_tab: defaultChild?.status,
														refund: null,
													}).filter(([_, v]) => v != null)
												);
												history.push(`${location.pathname}?${queryString.stringify(filteredParams)}`);
											},
										};
									})}
								/>
								{(configSmeId?.includes(user?.sme_id) ? CHILD_TAB_WITH_BKAV : CHILD_TAB)?.find((tab) => tab?.status == (params?.invoice || ""))?.children?.length > 0 && (
									<div
										className="d-flex flex-wrap py-2 mt-3"
										style={{
											position: "sticky",
											top: 90,
											background: "#fff",
											zIndex: 1,
											gap: 20,
											marginBottom: "5px",
										}}
									>
										<div className="d-flex flex-column py-2 w-100">
											<div className="d-flex flex-wrap">
												{(configSmeId?.includes(user?.sme_id) ? CHILD_TAB_WITH_BKAV : CHILD_TAB)
													?.find((tab) => tab?.status == (params?.invoice || ""))
													?.children?.map((sub_status, index) => {
														const isActiveSub = sub_status?.status == params?.sub_tab;

														return sub_status?.status == "need_update_info" ? (
															<OverlayTrigger
																overlay={
																	<Tooltip>
																		{formatMessage({
																			defaultMessage: "Hóa đơn bán trên sàn, người mua yêu cầu xuất hóa đơn nên cần cập nhật lại thông tin trước khi xuất hóa đơn.",
																		})}
																	</Tooltip>
																}
															>
																<span
																	key={`sub-status-order-${index}`}
																	className="py-2 px-6 d-flex justify-content-between align-items-center mr-3"
																	style={{
																		borderRadius: 20,
																		background: !!isActiveSub ? "#ff6d49" : "#828282",
																		color: "#fff",
																		cursor: "pointer",
																	}}
																	onClick={() => {
																		if (!isActiveSub) {
																			setIds([]);
																		}
																		history.push(`${location?.pathname}?${queryString.stringify(omit({ ...params, page: 1, sub_tab: sub_status?.status }, ["refund"]))}`);
																	}}
																>
																	{sub_status?.title}
																	<span className="mx-2">
																		<OrderCount
																			whereCondition={whereCondition}
																			status={
																				(configSmeId?.includes(user?.sme_id) ? CHILD_TAB_WITH_BKAV : CHILD_TAB)?.find((tab) => tab?.status == (params?.invoice || ""))
																					?.status
																			}
																			childStatus={sub_status?.status}
																		/>
																	</span>
																</span>
															</OverlayTrigger>
														) : (
															<span
																key={`sub-status-order-${index}`}
																className="py-2 px-6 d-flex justify-content-between align-items-center mr-3"
																style={{
																	borderRadius: 20,
																	background: !!isActiveSub ? "#ff6d49" : "#828282",
																	color: "#fff",
																	cursor: "pointer",
																}}
																onClick={() => {
																	if (!isActiveSub) {
																		setIds([]);
																	}
																	history.push(`${location?.pathname}?${queryString.stringify(omit({ ...params, page: 1, sub_tab: sub_status?.status }, ["refund"]))}`);
																	setStatusOrder(null);
																}}
															>
																{sub_status?.title}
																<span className="mx-2">
																	<OrderCount
																		whereCondition={whereCondition}
																		status={
																			(configSmeId?.includes(user?.sme_id) ? CHILD_TAB_WITH_BKAV : CHILD_TAB)?.find((tab) => tab?.status == (params?.invoice || ""))
																				?.status
																		}
																		childStatus={sub_status?.status}
																	/>
																</span>
															</span>
														);
													})}
											</div>

										</div>
									</div>
								)}
								{params?.invoice == 1 && (
									<div className="d-flex justify-content-between align-items-center p-4" style={{ zIndex: 100 }}>
										<div className="d-flex align-items-center" style={{ width: "40%" }}>
											<p className="mb-2 font-weight-bold mr-3" style={{ whiteSpace: "nowrap" }}>
												{formatMessage({ defaultMessage: "Loại trạng thái đơn" })}
											</p>

											<ReSelectStandalone
												className="w-100 select-report-custom"
												placeholder={formatMessage({ defaultMessage: "Tất cả" })}
												value={OPTIONS_ORDERS_STATUS?.find((option) => option?.value == statusOrder) || null}
												onChange={(values) => {
													history.push(
														`/finance/manage-finance-order?${queryString.stringify({
															...params,
															page: 1,
															refund: values?.value,
														})}`.replaceAll("%2C", ",")
													);
												}}
												formatOptionLabel={(option) => <div>{option.label}</div>}
												options={OPTIONS_ORDERS_STATUS}
												isClearable
											/>
										</div>

										{!params?.is_old_order && (
											<Button
												variant="secondary"
												onClick={() => setShowUploadFile(true)}
												leftIcon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-cloud-upload" viewBox="0 0 16 16">
													<path fillRule="evenodd" d="M4.406 1.342A5.53 5.53 0 0 1 8 0c2.69 0 4.923 2 5.166 4.579C14.758 4.804 16 6.137 16 7.773 16 9.569 14.502 11 12.687 11H10a.5.5 0 0 1 0-1h2.688C13.979 10 15 8.988 15 7.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 2.825 10.328 1 8 1a4.53 4.53 0 0 0-2.941 1.1c-.757.652-1.153 1.438-1.153 2.055v.448l-.445.049C2.064 4.805 1 5.952 1 7.318 1 8.785 2.23 10 3.781 10H6a.5.5 0 0 1 0 1H3.781C1.708 11 0 9.366 0 7.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383z" />
													<path fillRule="evenodd" d="M7.646 4.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V14.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708z" />
												</svg>}
											>
												{formatMessage({ defaultMessage: 'Nhập thông tin người mua theo file' })}
											</Button>
										)}

									</div>
								)}
							</div>
						</div>
					)}

					{params?.tab == 2 && (
						<div className="d-flex w-100 mt-2" style={{ background: "#fff", zIndex: 1, borderBottom: "none" }}>
							<Tab
								tabs={CHILD_TAB_RETURN_ORDER.map((_tab) => ({
									label: (
										<>
											{formatMessage(_tab.title)}
											<span className="mx-2">
												<OrderCount whereCondition={whereCondition} status={_tab.status} />
											</span>
										</>
									),
									value: _tab.status,
									isActive: () => _tab.status == (params?.invoiceCancel || ""),
									onClick: () => {
										setIds([]);
										history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, invoiceCancel: _tab.status })}`);
									},
								}))}
							/>
						</div>
					)}
				</Card>
			</Fragment>
		);
	}
);

export default OrderFilter;
