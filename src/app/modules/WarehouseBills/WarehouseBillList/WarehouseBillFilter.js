import React, { Fragment, memo, useEffect, useMemo, useRef, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import _ from "lodash";
import { useToasts } from "react-toast-notifications";
import queryString from "querystring";
import { ReSelectStandalone, Button, Input } from "../../../../ui/common";
import DateRangePicker from "rsuite/DateRangePicker";
import { PROTOCOL_IN, PROTOCOL_OUT, SEARCH_OPTIONS, SEARCH_OPTIONS_BILL_OUT, SEARCH_OPTIONS_BILL_IN, SEARCH_OPTIONS_BILL_PO, SEARCH_OPTIONS_PO } from "../WarehouseBillsUIHelper";
import dayjs from "dayjs";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import { FormattedMessage, useIntl } from "react-intl";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { HistoryRounded } from "@material-ui/icons";
import mutate_warehouseCreateRequestExportBill from "../../../../graphql/mutate_warehouseCreateRequestExportBill";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { map } from "lodash";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import clsx from "clsx";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import query_userCountWarehouseBill from "../../../../graphql/query_userCountWarehouseBill";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import Card from "@/ui/common/Card"
import { Tab } from "../../../../ui/common";

const { allowedMaxDays, afterToday, combine } = DateRangePicker;

const WarehouseBillFilter = ({ onShowUploadFile, whereCondition }) => {
	const { formatMessage } = useIntl();
	const location = useLocation();
	const history = useHistory();
	const params = queryString.parse(location.search.slice(1, 100000));
	const [valueRangeTime, setValueRangeTime] = useState(null);
	const [inputValue, setInputValue] = useState(params.q || "");
	const { addToast } = useToasts();

	const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
		variables: {
			context: "order",
		},
		fetchPolicy: "cache-and-network",
	});

	useEffect(() => {
		if (params?.gt || params?.lt) return;

		let rangeTimeConvert = [
			dayjs()
				.subtract(6, "day")
				.startOf("day")
				.toDate(),
			dayjs()
				.endOf("day")
				.toDate(),
		];
		if (params?.type != "vietful") {
			setValueRangeTime(rangeTimeConvert);
			history.push(
				`/products/warehouse-bill/list?${queryString.stringify({
					...params,
					gt: dayjs()
						.subtract(6, "day")
						.startOf("day")
						.unix(),
					lt: dayjs()
						.endOf("day")
						.unix(),
				})}`
			);
		}
	}, [params?.lt, params?.gt, params?.type]);
	const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
		fetchPolicy: "network-only",
		variables: {
			where: {
				status: { _eq: 10 },
			},
		},
	});

	const status = {
		status: {
			_in: ["complete", 'end'],
		},
	};

	const [countTotal, { loading: loadingWarehouseBillAggregate }] = useLazyQuery(query_userCountWarehouseBill);

	const { data: dataProviderConnected, loading: loadingProvider } = useQuery(query_prvListProviderConnected, {
		variables: {
			category_code: "fulfillment",
		},
		fetchPolicy: "cache-and-network",
	});

	const [mutate, { loading: loadingExport }] = useMutation(mutate_warehouseCreateRequestExportBill, {
		awaitRefetchQueries: true,
	});

	const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
		fetchPolicy: "cache-and-network",
	});

	const optionBrands = useMemo(() => {
		if (!dataBrand?.sme_brands?.length) return [];
		let _options = dataBrand?.sme_brands?.map((brand) => {
			return { label: brand.name, value: brand.id };
		});
		return _options;
	}, [dataBrand]);

	const currentBrands = useMemo(() => {
		let parseParamsBrands = params?.brands?.split(",");
		let _current = optionBrands?.filter((_option) => parseParamsBrands?.some((param) => Number(param) == _option?.value));

		return _current || [];
	}, [params?.brands, optionBrands]);

	useMemo(() => {
		if (!params?.gt || !params?.lt) return;

		let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
		setValueRangeTime(rangeTimeConvert);
	}, [params?.gt, params?.lt, params?.type]);

	const disabledFutureDate = (date) => {
		const today = new Date();
		today.setHours(23, 59, 59, 999);
		return date > today; // trả về true nếu ngày được chọn là ngày trong tương lai
	};

	const [current, options] = useMemo(() => {
		let _options =
			dataStore?.sc_stores?.map((_store) => {
				let _channel = dataStore?.op_connector_channels?.find((_ccc) => _ccc.code == _store.connector_channel_code);
				return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url };
			}) || [];

		let _current = _options.filter((_store) => params?.store?.includes(_store.value)) || [];

		return [_current, _options];
	}, [dataStore, params]);

	const [from, to] = useMemo(() => {
		if (!params.gt || !params.lt) return [];
		return [+params?.gt, +params?.lt];
	}, [params?.gt, params?.lt]);

	const protocol = useMemo(() => {
		try {
			if (!params?.protocol) return;

			return +params?.protocol;
		} catch (error) {
			return {};
		}
	}, [params?.protocol]);

	const searchType = useMemo(() => {
		if (!params?.search_type) return "code";
		return params?.search_type;
	}, [params?.search_type]);

	const searchValue = useMemo(() => {
		if (!params?.q) return "";
		return params?.q?.trim();
	}, [params?.q]);

	const stores = useMemo(() => {
		if (!params?.store) return [];
		return params?.store?.split(",").map((item) => +item);
	}, [params?.store]);

	const warehouseId = useMemo(() => {
		if (!params?.warehouseId) return;

		return +params?.warehouseId;
	}, [params?.warehouseId]);

	const dateSearchType = useMemo(() => {
		if (!params?.date_search_type) return "created_at";

		return params?.date_search_type;
	}, [params?.date_search_type]);

	const type = useMemo(() => {
		if (!params?.type) return "in";

		return params?.type;
	}, [params?.type]);

	const brand_ids = useMemo(() => {
		if (!params?.brands) return [];

		return params?.brands?.split(",")?.map((brand) => +brand);
	}, [params?.brands]);

	const onExportFile = async () => {
		const {data: dataTotal} = await countTotal({
			variables: {
				...whereCondition,
				...status,
			}
		})
		const total = dataTotal?.userCountWarehouseBill?.complete + dataTotal?.userCountWarehouseBill?.end
		const { data: dataExport } = await mutate({
			variables: {
				warehouseCreateRequestExportBillInput: {
					from,
					to,
					protocol,
					searchType,
					searchValue,
					stores,
					total,
					warehouseId,
					dateSearchType,
					type,
					brand_ids,
				},
			},
		});
		if (dataExport?.warehouseCreateRequestExportBill?.success) {
			addToast(formatMessage({ defaultMessage: "Tạo yêu cầu xuất phiếu thành công" }), { appearance: "success" });
			if (params?.type == "out") {
				history.push("/products/warehouse-bill/exportfile-bill-out");
			} else {
				history.push("/products/warehouse-bill/exportfile-bill-in");
			}
		} else {
			addToast(dataExport?.warehouseCreateRequestExportBill?.message || formatMessage({ defaultMessage: `Tạo yêu cầu xuất phiếu thất bại` }), { appearance: "error" });
		}
	};

	const SUB_TABS = useMemo(
		() => [
			{ id: "out", title: formatMessage({ defaultMessage: "Đơn bán" }) },
			{ id: "in", title: formatMessage({ defaultMessage: "Đơn hoàn" }) },
		],
		[formatMessage]
	);

	useEffect(() => {
		setInputValue(params?.q || "");
	}, [params?.q]);

	return (
		<>
			<LoadingDialog show={loadingExport || loadingWarehouseBillAggregate || loadingProvider} />
			<Card>
				{params?.type === "kiotviet" && (
					<Tab
						className="tw-mb-4"
						tabs={SUB_TABS.map((tab) => ({
							value: tab.id,
							label: tab.title,
							isActive: () => (params?.sub_tab ? tab.id === params?.sub_tab : tab?.id === "out"),
							onClick: () => {
								const newParams = _.omit(params, [
									"q",
									"warehouseId",
									"store",
									"brands",
									"protocol",
									"gt",
									"lt",
								]);

								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...newParams,
										page: 1,
										sub_tab: tab.id,
									})}`
								);
							}
						}))}
					/>
				)}
				<div className="row mb-4 d-flex align-items-center">
					{params?.type != "vietful" ? (
						<>
							{(params.type != "out" && params.type != "kiotviet") || params?.sub_tab == "in" ? (
								<div className="col-2 pr-0">
									<ReSelectStandalone
										isFilter
										// className="w-100 custom-select-warehouse"
										value={
											_.find(_.omit(SEARCH_OPTIONS_BILL_IN, ["placeholder"]), (_bill) => _bill?.value == params?.date_search_type) ||
											_.omit(SEARCH_OPTIONS_BILL_IN[0], ["placeholder"])
										}
										options={_.map(SEARCH_OPTIONS_BILL_IN, (_bill) => _.omit(_bill, ["placeholder"]))}
										onChange={(value) => {
											history.push(
												`/products/warehouse-bill/list?${queryString.stringify({
													...params,
													page: 1,
													date_search_type: value.value,
												})}`
											);
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
										hideBottom
									/>
								</div>
							) : (
								<div className="col-2 pr-0" style={{ zIndex: 95 }}>
									<ReSelectStandalone
										isFilter
										// className="w-100 custom-select-warehouse"
										value={
											_.find(_.omit(SEARCH_OPTIONS_BILL_OUT, ["placeholder"]), (_bill) => _bill?.value == params?.date_search_type) ||
											_.omit(SEARCH_OPTIONS_BILL_OUT[0], ["placeholder"])
										}
										options={_.map(SEARCH_OPTIONS_BILL_OUT, (_bill) => _.omit(_bill, ["placeholder"]))}
										onChange={(value) => {
											history.push(
												`/products/warehouse-bill/list?${queryString.stringify({
													...params,
													page: 1,
													date_search_type: value.value,
												})}`
											);
										}}
										formatOptionLabel={(option, labelMeta) => {
											return <div>{option.label}</div>;
										}}
										hideBottom
									/>
								</div>
							)}
						</>
					) : (
						<>
							<div className="col-2 pr-0">
								<ReSelectStandalone
									isFilter
									// className="w-100 custom-select-warehouse"
									value={
										_.find(_.omit(SEARCH_OPTIONS_BILL_PO, ["placeholder"]), (_bill) => _bill?.value == params?.date_search_type) || _.omit(SEARCH_OPTIONS_BILL_PO[0], ["placeholder"])
									}
									options={_.map(SEARCH_OPTIONS_BILL_PO, (_bill) => _.omit(_bill, ["placeholder"]))}
									onChange={(value) => {
										history.push(
											`/products/warehouse-bill/list?${queryString.stringify({
												...params,
												page: 1,
												date_search_type: value.value,
											})}`
										);
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div>{option.label}</div>;
									}}
									hideBottom
								/>
							</div>
						</>
					)}
					<div className="col-4 p-0">
						<DateRangePicker
							className="custome__style__input__date_filter"
							style={{ width: "100%" }}
							character={" - "}
							format={"dd/MM/yyyy HH:mm"}
							value={valueRangeTime}
							disabledDate={disabledFutureDate}
							placeholder={"dd/MM/yyyy HH:mm - dd/MM/yyyy HH:mm"}
							placement={"bottomEnd"}
							onChange={(values) => {
								let queryParams = {};

								if (!!values) {
									if (dayjs(values[0]).unix() > dayjs(values[1]).unix()) {
										addToast(formatMessage({ defaultMessage: "Thời gian bắt đầu không được lớn hơn thời gian kết thúc" }), { appearance: "error" });
										return;
									}
									let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];

									queryParams = {
										...params,
										gt: gtCreateTime,
										lt: ltCreateTime,
									};
								} else {
									queryParams = _.omit({ ...params }, ["gt", "lt"]);
								}
								setValueRangeTime(values);
								history.push(`/products/warehouse-bill/list?${queryString.stringify(queryParams)}`);
							}}
							shouldDisableDate={!["vietful"].includes(params?.type) ? false : combine(allowedMaxDays(31), afterToday())}
							locale={{
								sunday: "CN",
								monday: "T2",
								tuesday: "T3",
								wednesday: "T4",
								thursday: "T5",
								friday: "T6",
								saturday: "T7",
								ok: "Đồng ý",
								today: "Hôm nay",
								yesterday: "Hôm qua",
								hours: "Giờ",
								minutes: "Phút",
								seconds: "Giây",
								formattedMonthPattern: "MM/yyyy",
								formattedDayPattern: "dd/MM/yyyy",
								last7Days: "7 ngày qua",
							}}
						/>
					</div>

					<div className="col-3" style={{ zIndex: 95 }}>
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Kho" })}
							isClearable
							className="w-100 custom-select-warehouse"
							value={
								_.find(
									_.map(dataWarehouse?.smeWarehouse?.data, (_item) => ({ value: _item?.id, label: _item?.name })),
									(_item) => _item?.value == params?.warehouseId
								) || null
							}
							options={
								params?.type == "kiotviet"
									? dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 3)?.map((_item) => ({ value: _item?.id, label: _item?.name }))
									: _.map(dataWarehouse?.smeWarehouse?.data, (_item) => ({ value: _item?.id, label: _item?.name }))
							}
							onChange={(values) => {
								if (!values) {
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify(
											_.omit(
												{
													...params,
												},
												["warehouseId"]
											)
										)}`
									);
									return;
								}
								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...params,
										page: 1,
										warehouseId: values.value,
									})}`
								);
							}}
							hideBottom
						/>
					</div>
					<div className="col-3">
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Chọn nhãn quản lý" })}
							isClearable
							style={{ zIndex: 10 }}
							className="w-100 custom-select-brand"
							value={currentBrands}
							options={optionBrands}
							isMulti
							onChange={(values) => {
								const brandPush = values?.length > 0 ? map(values, "value")?.join(",") : undefined;
								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...params,
										page: 1,
										brands: brandPush,
									})}`.replaceAll("%2C", ",")
								);
							}}
							formatOptionLabel={(option, labelMeta) => {
								return <div>{option.label}</div>;
							}}
							hideBottom
						/>
					</div>
				</div>
				<div className="row">
					{params?.type != "vietful" ? (
						<div className="col-2 pr-0" style={{ zIndex: 2 }}>
							<ReSelectStandalone
								isFilter
								// className="w-100 custom-select-warehouse"
								value={_.find(_.omit(SEARCH_OPTIONS, ["placeholder"]), (_bill) => _bill?.value == params?.search_type) || _.omit(SEARCH_OPTIONS[0], ["placeholder"])}
								options={_.map(SEARCH_OPTIONS, (_bill) => _.omit(_bill, ["placeholder"]))}
								onChange={(value) => {
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify({
											...params,
											page: 1,
											search_type: value.value,
										})}`
									);
								}}
								formatOptionLabel={(option, labelMeta) => {
									return <div>{option.label}</div>;
								}}
								hideBottom
							/>
						</div>
					) : (
						<div className="col-2 pr-0" style={{ zIndex: 2 }}>
							<ReSelectStandalone
								isFilter
								// className="w-100 custom-select-warehouse"
								value={_.find(_.omit(SEARCH_OPTIONS_PO, ["placeholder"]), (_bill) => _bill?.value == params?.search_type) || _.omit(SEARCH_OPTIONS_PO[0], ["placeholder"])}
								options={_.map(SEARCH_OPTIONS_PO, (_bill) => _.omit(_bill, ["placeholder"]))}
								onChange={(value) => {
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify({
											...params,
											page: 1,
											search_type: value.value,
										})}`
									);
								}}
								formatOptionLabel={(option, labelMeta) => {
									return <div>{option.label}</div>;
								}}
								hideBottom
							/>
						</div>
					)}
					<div className="col-4 input-icon p-0" style={{ height: "fit-content" }}>
						<Input
							type="text"
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
							placeholder={
								params?.type != "vietful"
									? formatMessage(_.find(SEARCH_OPTIONS, (_bill) => _bill.value == params?.search_type)?.placeholder || SEARCH_OPTIONS[0].placeholder)
									: formatMessage(_.find(SEARCH_OPTIONS_PO, (_bill) => _bill.value == params?.search_type)?.placeholder || SEARCH_OPTIONS_PO[0].placeholder)
							}
							leftIcon={
								<i className="flaticon2-search-1 icon-md"></i>
							}
							onBlur={(e) => {
								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...params,
										page: 1,
										q: e.target.value,
									})}`
								);
							}}
							onKeyDown={(e) => {
								if (e.keyCode == 13) {
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify({
											...params,
											page: 1,
											q: e.target.value,
										})}`
									);
								}
							}}
							style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
							className="tw-rounded-l-none"
						/>
					</div>
					{params?.type != "vietful" && (
						<div className="col-3">
							<ReSelectStandalone
								placeholder={formatMessage({ defaultMessage: "Gian hàng" })}
								isClearable
								isMulti
								className="w-100 custom-select-warehouse"
								value={current}
								options={options}
								onChange={(values) => {
									const stores = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify({
											...params,
											page: 1,
											store: stores,
										})}`.replaceAll("%2C", ",")
									);
								}}
								formatOptionLabel={(option, labelMeta) => {
									return (
										<div>
											{" "}
											<img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {option.label}
										</div>
									);
								}}
								hideBottom
							/>
						</div>
					)}

					<div className="col-3">
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Hình thức" })}
							isClearable
							className="w-100 custom-select-warehouse"
							value={_.find(params?.type == "out" || params?.sub_tab == "out" ? PROTOCOL_OUT : PROTOCOL_IN, (_item) => _item?.value == params?.protocol) || null}
							options={params?.type == "out" || params?.sub_tab == "out" ? PROTOCOL_OUT : PROTOCOL_IN}
							onChange={(values) => {
								if (!values) {
									history.push(
										`/products/warehouse-bill/list?${queryString.stringify(
											_.omit(
												{
													...params,
												},
												["protocol"]
											)
										)}`
									);
									return;
								}
								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...params,
										page: 1,
										protocol: values.value,
									})}`
								);
							}}
							formatOptionLabel={(option, labelMeta) => {
								return <div>{option.label}</div>;
							}}
							hideBottom
						/>
					</div>
				</div>
			</Card>
			
			{!["kiotviet", "vietful"]?.includes(params?.type) && (
				<Card>
					<div className="row d-flex align-items-center justify-content-end">
						<div className="d-flex justify-content-start">
							{params?.type == "out" && (
								<AuthorizationWrapper keys={["warehouse_bill_out_action"]}>
									<Button
										variant="primary"
										size="default"
										className="mr-2"
										onClick={(e) => {
											e.preventDefault();
											history.push(`/products/warehouse-bill/create?type=${params?.type == "out" ? "out" : "in"}`);
										}}
										style={{ flex: 1, whiteSpace: "nowrap" }}
									>
										{formatMessage({ defaultMessage: "Tạo phiếu xuất kho" })}
									</Button>
								</AuthorizationWrapper>
							)}
							{params?.type != "out" && (
								<AuthorizationWrapper keys={["warehouse_bill_in_create"]}>
									<Button
										// variant="primary"
										// size="default"
										className="mr-2"
										onClick={(e) => {
											e.preventDefault();
											history.push(`/products/warehouse-bill/create?type=${params?.type == "out" ? "out" : "in"}`);
										}}
										// style={{ flex: 1, whiteSpace: "nowrap" }}
									>
										{formatMessage({ defaultMessage: "Tạo phiếu nhập kho" })}
									</Button>
								</AuthorizationWrapper>
							)}
						</div>
						<div className="d-flex justify-content-end">
							{params?.type == "out" && (
								<AuthorizationWrapper keys={["warehouse_bill_out_action"]}>
									<Button
										variant="secondary"
										size="default"
										className="mr-2"
										onClick={(e) => {
											e.preventDefault();
											onShowUploadFile();
										}}
									>
										{formatMessage({ defaultMessage: "Nhập file" })}
									</Button>
								</AuthorizationWrapper>
							)}
							{params?.type != "out" && (
								<AuthorizationWrapper keys={["warehouse_bill_in_create"]}>
									<Button
										variant="secondary"
										size="default"
										className="mr-2"
										onClick={(e) => {
											e.preventDefault();
											onShowUploadFile();
										}}
									>
										{formatMessage({ defaultMessage: "Nhập file" })}
									</Button>
								</AuthorizationWrapper>
							)}

							{params?.type == "out" && params?.status == "complete" && (
								<AuthorizationWrapper keys={["warehouse_bill_view"]}>
									<TooltipWrapper note={formatMessage({ defaultMessage: "Hệ thống xuất file theo bộ lọc đã chọn" })}>
										<Button
											variant="primary"
											size="default"
											className="mr-2"
											disabled={loadingWarehouseBillAggregate}
											onClick={async (e) => {
												e.preventDefault();
												await onExportFile();
											}}
										>
											{formatMessage({ defaultMessage: "Xuất file" })}
										</Button>
									</TooltipWrapper>
									<Button
										variant="secondary"
										size="default"
										className="ml-1"
										onClick={(e) => {
											e.preventDefault();
											history.push("/products/warehouse-bill/exportfile-bill-out");
										}}
									>
										<HistoryRounded />
									</Button>
								</AuthorizationWrapper>
							)}

							{params?.type != "out" && params?.status == "complete" && (
								<AuthorizationWrapper keys={["warehouse_bill_view"]}>
									<TooltipWrapper note={formatMessage({ defaultMessage: "Hệ thống xuất file theo bộ lọc đã chọn" })}>
										<Button
											variant="primary"
											size="default"
											className="mr-2"
											onClick={async (e) => {
												e.preventDefault();
												await onExportFile();
											}}
										>
											{formatMessage({ defaultMessage: "Xuất file" })}
										</Button>
									</TooltipWrapper>
									<Button
										variant="secondary"
										size="default"
										className="ml-1"
										onClick={(e) => {
											e.preventDefault();
											history.push("/products/warehouse-bill/exportfile-bill-in");
										}}
									>
										<HistoryRounded />
									</Button>
								</AuthorizationWrapper>
							)}
						</div>
					</div>
				</Card>
			)}
		</>
	);
};

export default memo(WarehouseBillFilter);
