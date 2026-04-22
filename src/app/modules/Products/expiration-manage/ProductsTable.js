// React bootstrap table next =>
// DOCS: https://react-bootstrap-table.github.io/react-bootstrap-table2/docs/
// STORYBOOK: https://react-bootstrap-table.github.io/react-bootstrap-table2/storybook/index.html
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as uiHelpers from "../ProductsUIHelpers";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { formatNumberToCurrency } from "../../../../utils";
import client from "../../../../apollo";
import Select from "react-select";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import Table from "rc-table";
import "rc-table/assets/index.css";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Link } from "react-router-dom";
import InfoProduct from "../../../../components/InfoProduct";
import DateRangePicker from "rsuite/DateRangePicker";
import { OPTIONS_TYPE_FILTER } from "../ProductsUIHelpers";
import _, { omit } from "lodash";
import dayjs from "dayjs";
import Pagination from "../../../../components/Pagination";
import query_InventoryItemLocationGroupByExpiredAtList from "../../../../graphql/query_ inventoryItemLocationGroupByExpiredAtList";
import query_inventoryItemLocationGroupByExpiredAtCount from "../../../../graphql/query_inventoryItemLocationGroupByExpiredAtCount";
import ModalDetailStock from "./dialog/ModalDetailStock";
import { Tab, ReSelectStandalone, Input, Button } from "@/ui/common"
import Card from "@/ui/common/Card";
import { TableBasic } from "@/ui/common";

export function ProductsTable({}) {
	const params = queryString.parse(useLocation().search.slice(1, 100000));
	const history = useHistory();
	const [count, setCount] = useState(null);
	const [valueRangeTime, setValueRangeTime] = useState([]);
	const [sort, setSort] = useState("desc");
	const [showDetailStock, setShowDetailStock] = useState(null);
	const { addToast } = useToasts();
	const { formatMessage } = useIntl();

	useMemo(() => {
		setSort(params?.sort ?? "desc");
	}, [params?.sort]);

	useMemo(() => {
		if (params?.lt && params?.gt) {
			setValueRangeTime([new Date(params?.lt * 1000), new Date(params?.gt * 1000)]);
		}
	}, [params?.lt, params?.gt]);

	let page = useMemo(() => {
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
	let limit = useMemo(() => {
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
	let type = useMemo(() => {
		const currentTime = new Date();
		if (!params.type) {
			return {};
		}
		if (params.type == "current") {
			return { expired_at: { _gt: currentTime } };
		}
		if (params.type == "near_out_of_date") {
			return {
				expired_at: { _gt: currentTime },
				expired_warning_at: { _lt: currentTime },
			};
		}
		if (params.type == "stop_selling") {
			return {
				stop_sale_at: { _lt: currentTime },
				expired_at: { _gt: currentTime },
			};
		}
		if (params.type == "out_of_date") {
			return {
				expired_at: { _lt: currentTime },
			};
		}
		return {};
	}, [params.type]);

	let search = useMemo(() => {
		if (!params?.name) return {};
		if (!params?.typeSearch) return { variant: { product: { name: { _ilike: `%${params?.name}%` } } } };
		if (params?.typeSearch == "variant_name") {
			return {
				variant: { product: { name: { _ilike: `%${params?.name}%` } } },
			};
		}
		if (params?.typeSearch == "sku") {
			return {
				variant: { sku: { _ilike: `%${params?.name}%` } },
			};
		}
		if (params?.typeSearch == "lot_serial") {
			return {
				lot_number: { _ilike: `%${params?.name}%` },
			};
		}
	}, [params?.name, params?.typeSearch]);

	let brands = useMemo(() => {
		if (!params?.brands) return {};
		if (params?.brands) {
			return {
				variant: { sme_brand_id: { _in: params?.brands?.split(",")?.map((br) => +br) } },
			};
		}
	}, [params?.brands]);

	const optionOrderBy = [
		{
			value: "inbound_at",
			label: formatMessage({ defaultMessage: "Ngày nhập kho" }),
		},
		{
			value: "expired_at",
			label: formatMessage({ defaultMessage: "Ngày hết hạn" }),
		},
		{
			value: "stop_sale_at",
			label: formatMessage({ defaultMessage: "Ngày dừng bán" }),
		},
		{
			value: "sku",
			label: formatMessage({ defaultMessage: "Mã SKU" }),
		},
	];

	const [orderBy, setOrderBy] = useState(optionOrderBy[0]);

	useEffect(() => {
		setOrderBy(optionOrderBy.find((element) => element.value == params?.order_by) ?? optionOrderBy[0]);
	}, [params?.order_by]);

	const rangeTime = useMemo(() => {
		if (!params?.gt || !params?.lt) return {};
		if (params?.typeFilter == "expiration_date") {
			return {
				expired_at: { _gte: dayjs(params?.lt * 1000), _lte: dayjs(params?.gt * 1000) },
			};
		}
		if (params?.typeFilter == "production_date") {
			return {
				inbound_at: { _gte: dayjs(params?.lt * 1000), _lte: dayjs(params?.gt * 1000) },
			};
		}
		return {
			inbound_at: { _gte: dayjs(params?.lt * 1000), _lte: dayjs(params?.gt * 1000) },
		};
	}, [params?.typeFilter, params?.gt, params?.lt]);

	const whereCondition = useMemo(() => {
		return {
			...type,
			...rangeTime,
			...(search?.lot_number ? { lot_number: search.lot_number } : {}),

			variant: {
				...(search?.variant || {}),
				...(brands?.variant || {}),
			},
		};
	}, [type, rangeTime, search, brands]);

	let whereConditionInventoryItems = useMemo(() => {
		return {
			expired_at: { _is_null: false },
			...whereCondition,
			...(!!params?.warehouseid
				? {
						sme_warehouse_id: { _in: params?.warehouseid?.split(",").map((wh) => +wh) },
				  }
				: {}),
			...(!!params?.lt ? rangeTime : {}),
		};
	}, [whereCondition, params?.warehouseid, params?.lt, params?.gt]);

	let orderByInventories = useMemo(() => {
		return {
			[`${orderBy?.value}`]: sort,
		};
	}, [sort, orderBy]);

	const { data: itemInventory, loading, error, refetch } = useQuery(query_InventoryItemLocationGroupByExpiredAtList, {
		variables: {
			limit,
			offset: (page - 1) * limit,
			where: whereConditionInventoryItems,
			order_by: orderByInventories,
		},
		fetchPolicy: "no-cache",
	});

	const querySum = useMemo(() => {
		return {
			sumInventory: query_inventoryItemLocationGroupByExpiredAtCount,
		};
	}, [params?.warehouseid]);

	useEffect(() => {
		const currentTime = new Date();
		const baseWhere = {
			...(search?.lot_number ? { lot_number: search.lot_number } : {}),
			...(!!params?.warehouseid
				? {
						sme_warehouse_id: {
							_in: params?.warehouseid?.split(",").map((wh) => +wh),
						},
				  }
				: {}),
			variant: {
				...(search?.variant || {}),
				...(brands?.variant || {}),
			},
			stock_actual: { _gt: 0 },
		};

		const queries = [
			{ ...baseWhere, expired_at: { _is_null: false } }, // all
			{ ...baseWhere, expired_at: { _gt: currentTime } }, // current
			{
				...baseWhere,
				expired_at: { _gt: currentTime },
				expired_warning_at: { _lt: currentTime },
			}, // near_out_of_date
			{
				...baseWhere,
				stop_sale_at: { _lt: currentTime },
				expired_at: { _gt: currentTime },
			}, // stop_selling
			{ ...baseWhere, expired_at: { _lt: currentTime } }, // out_of_date
		];

		Promise.all(
			queries.map((where) =>
				client.query({
					query: querySum.sumInventory,
					fetchPolicy: "network-only",
					variables: { where },
				})
			)
		).then((res) => {
			setCount({
				all: res[0].data?.inventoryItemLocationGroupByExpiredAtCount?.data,
				current: res[1].data?.inventoryItemLocationGroupByExpiredAtCount?.data,
				nearOutOfDate: res[2].data?.inventoryItemLocationGroupByExpiredAtCount?.data,
				stopSelling: res[3].data?.inventoryItemLocationGroupByExpiredAtCount?.data,
				outOfDate: res[4].data?.inventoryItemLocationGroupByExpiredAtCount?.data,
			});
		});
	}, [params?.warehouseid, params.name, type, params.type, params?.typeSearch, brands]);

	const timeDiff = (timestampt) => {
		const now = dayjs().startOf("day"); // Đặt thời gian hiện tại về đầu ngày
		const stopTime = dayjs(timestampt).startOf("day"); // Đặt thời gian của timestampt về đầu ngày
		const remainingDays = stopTime.diff(now, "day");
		return remainingDays;
	};

	const _attributes = (product) => {
		let attributes = [];
		if (product?.variant?.attributes && product?.variant?.attributes.length > 0) {
			for (let index = 0; index < product?.variant?.attributes.length; index++) {
				const element = product?.variant?.attributes[index];
				attributes.push(`${element?.sme_catalog_product_attribute_value?.name}`);
			}
			return attributes.join(" - ");
		}
		return null;
	};

	let totalRecord = itemInventory?.inventoryItemLocationGroupByExpiredAtCount?.data || 0;
	let totalPage = Math.ceil(totalRecord / limit);

	const columns = [
		{
			title: (
				<div className="d-flex align-items-center">
					<span className="ml-2">SKU</span>
				</div>
			),
			dataIndex: "sku",
			key: "sku",
			align: "left",
			width: 350,
			fixed: "left",
			render: (item, record) => {
				return (
					<div className="d-flex align-items-center">
						<div className="d-flex ml-2">
							<Link style={{ color: "black" }} to={`/products/edit/${record?.product_id}`} target="_blank">
								<InfoProduct sku={record?.variant?.sku} isSingle hideSku={true} />
							</Link>
						</div>
					</div>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tên hàng hóa" }),
			dataIndex: "product",
			key: "product",
			align: "left",
			width: 350,
			render: (item, record) => {
				const imageLink = record?.variant?.sme_catalog_product_variant_assets?.length > 0 ? record?.variant?.sme_catalog_product_variant_assets[0] : {};
				return (
					<>
						<div className="d-flex align-items-center">
							<OverlayTrigger
								overlay={
									<Tooltip title="#1234443241434">
										<div
											style={{
												backgroundColor: "#F7F7FA",
												width: 160,
												height: 160,
												borderRadius: 4,
												overflow: "hidden",
												minWidth: 160,
											}}
											className="mr-2"
										>
											{!!imageLink?.asset_url && <img src={imageLink?.asset_url} style={{ width: 160, height: 160, objectFit: "contain" }} />}
										</div>
									</Tooltip>
								}
							>
								<Link to={!record?.variant?.attributes?.length > 0 ? `/products/edit/${record?.product_id}` : `/products/stocks/detail/${record?.variant?.id}`} target="_blank">
									<div
										style={{
											backgroundColor: "#F7F7FA",
											width: 20,
											height: 20,
											borderRadius: 4,
											overflow: "hidden",
											minWidth: 20,
										}}
										className="mr-2"
									>
										{!!imageLink?.asset_url && <img src={imageLink?.asset_url} style={{ width: 20, height: 20, objectFit: "contain" }} />}
									</div>
								</Link>
							</OverlayTrigger>
							<div>
								<div className="d-flex">
									<InfoProduct
										name={record?.variant?.sme_catalog_product?.name}
										isSingle
										url={!record?.variant?.attributes?.length ? `/products/edit/${record?.product_id}` : `/products/stocks/detail/${record?.variant?.id}`}
									/>
								</div>
							</div>
						</div>
						{!!_attributes(record) && (
							<div className="mt-2">
								<span className="text-secondary-custom font-weight-normal fs-12">{_attributes(record)}</span>
							</div>
						)}
					</>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Ngày hết hạn" }),
			dataIndex: "expire_at",
			key: "expire_at",
			align: "left",
			width: 150,
			render: (item, record) => {
				return (
					<b className="fs-14">
						{record?.expired_at
							? dayjs(record?.expired_at)
									.startOf("day")
									.format("DD-MM-YYYY")
							: "--"}
					</b>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tồn thực tế" }),
			dataIndex: "stock_actual",
			key: "stock_actual",
			align: "left",
			width: 150,
			render: (item, record) => {
				return (
					<div className="d-flex align-items-center" style={{ gap: 4 }}>
						<b className="fs-14">{record?.stock_actual}</b>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="16"
							height="16"
							fill="currentColor"
							class="bi bi-file-earmark-text text-primary cursor-pointer"
							viewBox="0 0 16 16"
							onClick={() => {
								setShowDetailStock({
									show: true,
									item: record,
								});
							}}
						>
							<path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5" />
							<path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" />
						</svg>
					</div>
				);
			},
		},
		// {
		// 	title: formatMessage({ defaultMessage: "Mã lô" }),
		// 	dataIndex: "lot_number",
		// 	key: "lot_number",
		// 	align: "left",
		// 	width: 100,
		// 	render: (item, record) => {
		// 		return <b>{record?.lot_number || "--"}</b>;
		// 	},
		// },
		// {
		// 	title: formatMessage({ defaultMessage: "Ngày nhập hàng" }),
		// 	dataIndex: "inbound_at",
		// 	key: "inbound_at",
		// 	align: "left",
		// 	width: 150,
		// 	render: (item, record) => {
		// 		return (
		// 			<>
		// 				<b>
		// 					{record?.inbound_at
		// 						? dayjs(record?.inbound_at)
		// 								.startOf("day")
		// 								.format("DD-MM-YYYY")
		// 						: "--"}
		// 				</b>
		// 			</>
		// 		);
		// 	},
		// },

		{
			title: formatMessage({ defaultMessage: "Thời gian SD còn lại" }),
			dataIndex: "stock_allocated",
			key: "stock_allocated",
			align: "left",
			width: 180,
			render: (item, record) => {
				return <b className="fs-14">{timeDiff(record?.stop_sale_at) >= 0 ? timeDiff(record?.stop_sale_at) : 0}</b>;
			},
		},
		{
			title: formatMessage({ defaultMessage: "Số ngày còn hạn" }),
			dataIndex: "stock_reserve",
			key: "stock_reserve",
			width: 150,
			align: "left",
			render: (item, record) => {
				return <b className="d-flex align-items-center fs-14">{timeDiff(record?.expired_at) >= 0 ? timeDiff(record?.expired_at) : "Hết hạn"}</b>;
			},
		},
		{
			title: formatMessage({ defaultMessage: "Hạn cảnh báo" }),
			dataIndex: "stock_available",
			key: "stock_available",
			align: "left",
			width: 150,
			render: (item, record) => {
				return (
					<b className="fs-14">
						{record?.expired_warning_at
							? dayjs(record?.expired_warning_at)
									.startOf("day")
									.format("DD-MM-YYYY")
							: "--"}
					</b>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Hạn dừng bán" }),
			dataIndex: "stock_shipping",
			key: "stock_shipping",
			align: "left",
			width: 150,
			render: (item, record) => {
				return (
					<b className="fs-14">
						{record?.stop_sale_at
							? dayjs(record?.stop_sale_at)
									.startOf("day")
									.format("DD-MM-YYYY")
							: "--"}
					</b>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Kho" }),
			dataIndex: "warehouse",
			key: "warehouse",
			width: 250,
			align: "left",
			render: (item, record) => {
				return <b className="fs-14">{record?.warehouse?.name}</b>;
			},
		},
	];

	const tabs = [
		{
			value: "all",
			label: (
				<>
					{formatMessage({ defaultMessage: "Tất cả" })} (
					{!count ? "-" : formatNumberToCurrency(count?.all)})
				</>
			),
			isActive: () => !params.type,
			onClick: () => {
				history.push(
					`/products/expiration-manage?${queryString.stringify(
					omit(
						{
						...params,
						page: 1,
						type: undefined,
						typeFilter: "production_date",
						},
						["lt", "gt"]
					)
					)}`
				);
				setValueRangeTime([]);
			},
		},
		{
			value: "current",
			label: (
			<>
				{formatMessage({ defaultMessage: "Còn hạn" })} (
				{!count ? "-" : formatNumberToCurrency(count?.current)})
			</>
			),
			isActive: () => params.type === "current",
			onClick: () => {
			history.push(
				`/products/expiration-manage?${queryString.stringify(
				omit(
					{
					...params,
					page: 1,
					type: "current",
					typeFilter: "expiration_date",
					},
					["lt", "gt"]
				)
				)}`
			);
			setValueRangeTime([]);
			},
		},
		{
			value: "near_out_of_date",
			label: (
			<>
				{formatMessage({ defaultMessage: "Sắp hết hạn" })} (
				{!count ? "-" : formatNumberToCurrency(count?.nearOutOfDate)})
			</>
			),
			isActive: () => params.type === "near_out_of_date",
			onClick: () => {
			history.push(
				`/products/expiration-manage?${queryString.stringify(
				omit(
					{
					...params,
					page: 1,
					type: "near_out_of_date",
					typeFilter: "expiration_date",
					},
					["lt", "gt"]
				)
				)}`
			);
			setValueRangeTime([]);
			},
		},
		{
			value: "stop_selling",
			label: (
			<>
				{formatMessage({ defaultMessage: "Dừng bán" })} (
				{!count ? "-" : formatNumberToCurrency(count?.stopSelling)})
			</>
			),
			isActive: () => params.type === "stop_selling",
			onClick: () => {
			history.push(
				`/products/expiration-manage?${queryString.stringify(
				omit(
					{
					...params,
					page: 1,
					type: "stop_selling",
					typeFilter: "production_date",
					},
					["lt", "gt"]
				)
				)}`
			);
			setValueRangeTime([]);
			},
		},
		{
			value: "out_of_date",
			label: (
			<>
				{formatMessage({ defaultMessage: "Hết hạn" })} (
				{!count ? "-" : formatNumberToCurrency(count?.outOfDate)})
			</>
			),
			isActive: () => params.type === "out_of_date",
			onClick: () => {
			history.push(
				`/products/expiration-manage?${queryString.stringify(
				omit(
					{
					...params,
					page: 1,
					type: "out_of_date",
					typeFilter: "production_date",
					},
					["lt", "gt"]
				)
				)}`
			);
			setValueRangeTime([]);
			},
		},
	];

	const rightContent = (
        <>
            <div className="mr-8">
                {formatMessage({ defaultMessage: "Sắp xếp theo" })}:
            </div>

            <div style={{ width: 230, zIndex: 99 }} className="mr-3">
                <ReSelectStandalone
                    // className="w-100 custom-select-warehouse"
                    value={orderBy}
                    options={optionOrderBy}
                    onChange={(values) => {
                        history.push(
                            `/products/expiration-manage?${queryString.stringify(
                                {
                                    ...params,
                                    page: 1,
                                    order_by: values.value,
                                },
                            )}`,
                        );
                    }}
                />
            </div>

            {/* sort desc */}
            <div
                onClick={() => {
                    history.push(
                        `/products/expiration-manage?${queryString.stringify({
                            ...params,
                            page: 1,
                            sort: "desc_nulls_last",
                        })}`,
                    );
                }}
                style={{
                    height: 32,
                    width: 32,
                    cursor: "pointer",
                    border:
                        sort === "desc_nulls_last"
                            ? "1px solid #FE5629"
                            : "1px solid #D9D9D9",
                }}
                className="justify-content-center d-flex align-items-center mr-3"
            >
				<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-sort-down" viewBox="0 0 16 16">
					<path d="M3.5 2.5a.5.5 0 0 0-1 0v8.793l-1.146-1.147a.5.5 0 0 0-.708.708l2 1.999.007.007a.497.497 0 0 0 .7-.006l2-2a.5.5 0 0 0-.707-.708L3.5 11.293V2.5zm3.5 1a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zM7.5 6a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zm0 3a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1h-3zm0 3a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1z" />
				</svg>
            </div>

            {/* sort asc */}
            <div
                onClick={() => {
                    history.push(
                        `/products/expiration-manage?${queryString.stringify({
                            ...params,
                            page: 1,
                            sort: "asc_nulls_last",
                        })}`,
                    );
                }}
                style={{
                    height: 32,
                    width: 32,
                    cursor: "pointer",
                    border:
                        sort === "asc_nulls_last"
                            ? "1px solid #FE5629"
                            : "1px solid #D9D9D9",
                }}
                className="justify-content-center d-flex align-items-center mr-4"
            >
				<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-sort-up" viewBox="0 0 16 16">
					<path d="M3.5 12.5a.5.5 0 0 1-1 0V3.707L1.354 4.854a.5.5 0 1 1-.708-.708l2-1.999.007-.007a.498.498 0 0 1 .7.006l2 2a.5.5 0 1 1-.707.708L3.5 3.707V12.5zm3.5-9a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zM7.5 6a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zm0 3a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1h-3zm0 3a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1z" />
				</svg>
            </div>
        </>
    );

	return (
		<>
			{showDetailStock?.show && <ModalDetailStock showDetailStock={showDetailStock} onHide={() => setShowDetailStock(null)} />}
			<Card isCardInline>
				<div className="row">
					<div className="d-flex w-100">
						<div style={{ position: "sticky", top: 100, zIndex: 10, fontSize: 14, flex: 1 }}>
							<Tab
								tabs={tabs}
								rightContent={rightContent}
								className="ml-3"
							/>
						</div>
					</div>
					<div className="row w-100 ml-0 tw-mt-4">
						<div className="col-2 ml-0 h-100 pr-0">
							<ReSelectStandalone
								isFilter
								hideBottom
								className="w-100 custom-select-order tw-rounded-r-none"
								options={params?.type == "current" || params?.type == "near_out_of_date" ? uiHelpers.OPTIONS_TYPE_FILTER : uiHelpers.OPTIONS_TYPE_FILTER.slice(0, 1)}
								value={_.find(OPTIONS_TYPE_FILTER, (_item) => _item?.value == params?.typeFilter) || OPTIONS_TYPE_FILTER[0]}
								onChange={(values) => {
									history.push(
										`/products/expiration-manage?${queryString.stringify({
											...params,
											page: 1,
											typeFilter: values.value,
										})}`
									);
								}}
								// styles={{
								// 	container: (styles) => ({
								// 		...styles,
								// 		zIndex: 10,
								// 	}),
								// }}
							/>
						</div>
						<div className="col-4 pl-0">
							<DateRangePicker
								style={{ width: "100%", borderRadius: 0, height: 38 }}
								character={" - "}
								format={"dd/MM/yyyy"}
								value={valueRangeTime}
								className="custome__style__input__date_filter"
								styles
								// disabledDate={disabledFutureDate}
								placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
								placement={"bottomStart"}
								onChange={(values) => {
									let queryParams = {};
									setValueRangeTime(values);

									if (!!values) {
										let [ltCreateTime, gtCreateTime] = [
											dayjs(values[0])
												.startOf("day")
												.unix(),
											dayjs(values[1])
												.endOf("day")
												.unix(),
										];

										queryParams = { ...params, page: 1, gt: gtCreateTime, lt: ltCreateTime };
									} else {
										queryParams = _.omit({ ...params, page: 1 }, ["gt", "lt"]);
									}

									history.push(`/products/expiration-manage?${queryString.stringify(queryParams)}`);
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
					</div>
				</div>
			</Card>

			<div>
				{loading && (
					<div className="text-center w-100 mt-4" style={{ position: "absolute" }}>
						<span className="ml-3 spinner spinner-primary"></span>
					</div>
				)}
				{!!error && !loading ? (
					<div className="w-100 text-center mt-10" style={{ position: "absolute" }}>
						<div className="d-flex flex-column justify-content-center align-items-center">
							<i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }}></i>
							<p className="mb-6">{formatMessage({ defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu" })}</p>
							<Button
								// className="btn btn-primary btn-elevate"
								// style={{ width: 100 }}
								onClick={(e) => {
									e.preventDefault();
									refetch();
								}}
							>
								{formatMessage({ defaultMessage: "Tải lại" })}
							</Button>
						</div>
					</div>
				) : (
					<TableBasic
						style={loading ? { opacity: 0.4 } : {}}
						columns={columns}
						data={itemInventory?.inventoryItemLocationGroupByExpiredAtList?.data || []}
						enableHorizontalScroll={true}
						headerStickyTop
						pagination={{
							page,
							totalPage,
							limit,
							totalRecord,
							count: itemInventory?.inventoryItemLocationGroupByExpiredAtList?.data?.length,
							loading,
							basePath: "/products/expiration-manage",
						}}
					/>
				)}
			</div>
		</>
	);
}
