import React, { memo, useMemo, useCallback, Fragment, useState, useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import WarehouseBillRow from "./WarehouseBillRow";
import { useToasts } from "react-toast-notifications";
import query_warehouse_bills from "../../../../graphql/query_warehouse_bills";
import { LIST_STATUS_IN, LIST_STATUS_OUT, MAX_NUM, TAB_STATUS_IN, TAB_STATUS_OUT } from "../WarehouseBillsUIHelper";
import _, { omit } from "lodash";
import { useIntl } from "react-intl";
import client from "../../../../apollo";
import query_userListWarehouseBills from "../../../../graphql/query_userListWarehouseBills";
import query_userCountWarehouseBillByStatus from "../../../../graphql/query_userCountWarehouseBillByStatus";
import { Checkbox, Button, Tab, TableBasic } from "../../../../ui/common";
import mutate_warehouseUserEndBill from "../../../../graphql/mutate_warehouseUserEndBill";
import ModalResult from "./ModalResult";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import Card from "@/ui/common/Card";

const queryRelateBills = async (ids) => {
	if (!ids?.length) return [];

	const { data } = await client.query({
		query: query_warehouse_bills,
		variables: {
			limits: ids?.length,
			where: {
				id: { _in: ids },
			},
		},
		fetchPolicy: "network-only",
	});

	return data?.warehouse_bills || [];
};

const WarehouseBillTable = ({ whereCondition, onDelete, onPrint, onConfirm, type, onCancel, dataStore, dataWarehouse, onComplete, onPaginationChange }) => {
	const { formatMessage } = useIntl();
	const params = queryString.parse(useLocation().search.slice(1, 100000));
	const history = useHistory();
	const location = useLocation();
	const { addToast } = useToasts();
	const [relateBill, setRelateBill] = useState([]);
	const [ids, setIds] = useState([]);
	const [dataResult, setDataResult] = useState(null);
	const [dataTotalTab, setDataTotalTab] = useState([]);
	const [loadingCount, setLoadingCount] = useState(false);

	const [warehouseUserEndBill, { loading: loadingWarehouseUserEndBill }] = useMutation(mutate_warehouseUserEndBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBill", "userListWarehouseBills"],
	});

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

	const difCondition = useMemo(() => {
		if (params?.status == "DIF_AFTER_IMPORT") {
			return {
				status: {
					_in: ["complete", "end"]
				},

				state: { _in: [2, 3] },
			};
		}
		if (params?.status == "is_purchase_order_completed") {
			return {
				is_purchase_order_completed: true,
			};
		}
		return {};
	}, [params?.status]);
	const { data, loading, error, refetch } = useQuery(query_userListWarehouseBills, {
		variables: {
			...whereCondition,
			...difCondition,
			limit: limit,
			offset: (page - 1) * limit,
		},
		fetchPolicy: "cache-and-network",
	});
	const stableWhere = useMemo(
		() => omit(whereCondition, 'status', 'sub_status'),
		[whereCondition]
	);
	useEffect(() => {
		if (!params?.gt || !params?.lt) return;
		const fetchData = async () => {
		  let listStatus = [];
	  
		  if (params?.type === 'out') {
			listStatus = LIST_STATUS_OUT;
		  } else if (!params?.type || params?.type === 'in') {
			listStatus = LIST_STATUS_IN;
		  }
	  
		  try {
			setLoadingCount(true)
			const results = await Promise.all(
			  listStatus.map(async (status) => {
				try {
				  const res = await client.query({
					query: query_userCountWarehouseBillByStatus,
					fetchPolicy: 'network-only',
					variables: {
					  ...stableWhere,
					  status,
					},
				  });
	  
				  return {
					status,
					data: res?.data?.userCountWarehouseBillByStatus?.count ?? 0,
				  };
				} catch {
				  return {
					status,
					data: 0,
				  };
				}
			  })
			);
	  
			const mapped = results.reduce((acc, item) => {
			  acc[item.status] = item.data;
			  return acc;
			}, {});
	  
			setDataTotalTab(mapped);
			setLoadingCount(false)
		  } catch (err) {
			setDataTotalTab({});
		  }
		};
	  
		fetchData();
	}, [stableWhere, params?.type]);
	const isSelectAll = useMemo(() => {
		return (
			ids?.length > 0 &&
			ids?.filter((x) => {
				return data?.userListWarehouseBills?.some((order) => order?.id === x?.id);
			})?.length == data?.userListWarehouseBills?.length
		);
	}, [ids, data]);

	useMemo(async () => {
		if (!data?.userListWarehouseBills?.some((item) => item?.related_warehouse_bill_id)) return [];
		const ids = data?.userListWarehouseBills?.filter((item) => item?.related_warehouse_bill_id)?.map((item) => item?.related_warehouse_bill_id);
		const dataRelateBills = await queryRelateBills(ids);
		setRelateBill(dataRelateBills);
	}, [data?.userListWarehouseBills]);

	let totalRecord = useMemo(() => {
		if (!params?.status || params?.status == "new") return dataTotalTab?.new;
		if (params?.status == "DIF_AFTER_IMPORT") {
			return dataTotalTab?.complete_with_state;
		} else if (params?.status == "cancel") {
			return dataTotalTab?.cancelled;
		} else if (params?.status == "is_purchase_order_completed") {
			return dataTotalTab?.purchase_order_complete;
		} else if (params?.status == "complete") {
			if (params?.sub_status == "end") {
				return dataTotalTab?.end;
			}
			return dataTotalTab?.complete;
		} else if (!!params?.status) {
			return dataTotalTab?.[params?.status];
		}
	}, [dataTotalTab, params?.status, params?.sub_status]);

	let totalPage = Math.ceil((totalRecord ?? 0) / limit);

	const columns = useMemo(() => {
		const baseCols = [];
		baseCols.push({
			key: 'code',
			title: (
				<div className="d-flex" style={{ gap: 4 }}>
					{type == "in" && params?.status == "complete" && params?.sub_status == "complete" && (
						<Checkbox
							size="checkbox-md"
							isSelected={isSelectAll}
							disabled={loading}
							onChange={(e) => {
								if (isSelectAll) {
									setIds(
										ids.filter((x) => {
											return !data?.userListWarehouseBills?.some((_bill) => _bill?.id === x?.id);
										})
									);
								} else {
									const tempArray = [...ids];
									let count = tempArray?.length;

									for (const _bill of data?.userListWarehouseBills || []) {
										const alreadySelected = tempArray.some((item) => item?.id === _bill?.id);
										if (!alreadySelected) {
											if (count < MAX_NUM) {
												tempArray.push(_bill);
												count++;
											} else {
												addToast(formatMessage({ defaultMessage: "Chỉ chọn tối đa {count} phần tử" }, { count: MAX_NUM }), { appearance: "error" });
												break;
											}
										}
									}

									setIds(tempArray);
								}
							}}
						/>
					)}
					<span>{formatMessage({ defaultMessage: "Mã phiếu" })}</span>
				</div>
			),
			align: "fixed",
			width: '18%',
		});
		if (type != "out") {
			baseCols.push({
				key: 'quantity',
				title: formatMessage({ defaultMessage: "Số lượng" }),
				width: '10%',
			});
		} else {
			baseCols.push({
				key: 'quantity',
				title: formatMessage({ defaultMessage: "Số lượng" }),
				width: '10%',
			});
		}
		baseCols.push(
			{ key: 'warehouse', title: formatMessage({ defaultMessage: "Kho" }), width: '14%' },
			{ key: 'brand', title: formatMessage({ defaultMessage: "Nhãn hàng" }), width: '13%' },
			{ key: 'protocol', title: formatMessage({ defaultMessage: "Hình thức" }), width: '10%' },
			{ key: 'time', title: formatMessage({ defaultMessage: "Thời gian" }), width: '13%' },
			{ key: 'creator', title: formatMessage({ defaultMessage: "Tài khoản thao tác" }), width: '13%' },
			{ key: 'actions', title: formatMessage({ defaultMessage: "Thao tác" }), width: '14%' }
		);
		return baseCols;
	}, [type, params?.status, params?.sub_status, isSelectAll, loading, ids, data?.userListWarehouseBills, formatMessage, setIds, addToast]);

	const warehouseBills = data?.userListWarehouseBills ?? [];

	useEffect(() => {
		if (onPaginationChange) {
			onPaginationChange(
				!error
					? {
						page,
						totalPage,
						limit,
						totalRecord: totalRecord ?? 0,
						count: warehouseBills.length,
						loading,
						basePath: "/products/warehouse-bill/list",
					}
					: undefined
			);
		}
	}, [error, page, totalPage, limit, totalRecord, warehouseBills.length, loading, onPaginationChange]);

	const renderBody = useCallback(
		(data) =>
			data.map((_wareHouseBill) => (
				<WarehouseBillRow
					key={`warehouse-bill-${_wareHouseBill.id}`}
					wareHouseBill={_wareHouseBill}
					onDelete={onDelete}
					onComplete={onComplete}
					onConfirm={onConfirm}
					onCancel={onCancel}
					onPrint={onPrint}
					stores={dataStore?.sc_stores}
					channels={dataStore?.op_connector_channels}
					relateBill={relateBill}
					ids={ids}
					setIds={setIds}
					isSelected={ids.some((_id) => _id.id == _wareHouseBill.id)}
					dataWarehouse={dataWarehouse}
				/>
			)),
		[
			onDelete,
			onComplete,
			onConfirm,
			onCancel,
			onPrint,
			dataStore?.sc_stores,
			dataStore?.op_connector_channels,
			relateBill,
			ids,
			setIds,
			dataWarehouse,
		]
	);

	return (
		<>
			{!!dataResult && (
				<ModalResult
					dataResult={dataResult}
					onHide={() => {
						setDataResult(null);
						setIds([]);
						history.push(
							`/products/warehouse-bill/list?${queryString.stringify({
								...params,
								page: 1,
							})}`
						);
					}}
				/>
			)}
			<div
				style={{
					borderBottomLeftRadius: 6,
					borderBottomRightRadius: 6,
					borderTopRightRadius: 6,
					minHeight: 300,
				}}
			>
				<Card isCardInline>
					<div className="d-flex w-100" style={{ zIndex: 93 }}>
						<div style={{ flex: 1 }}>
							<Tab
								className="tw-border-b-0"
								tabs={(type == "out" ? TAB_STATUS_OUT : TAB_STATUS_IN).map((_tab) => {
									const { title, status, children } = _tab;
									const defaultChild = children?.find((child) => !!child?.is_default);
									let total = dataTotalTab?.new;
									if (status == "DIF_AFTER_IMPORT") {
										total = dataTotalTab?.complete_with_state;
									} else if (status == "cancel") {
										total = dataTotalTab?.cancelled;
									} else if (status == "complete") {
										total = dataTotalTab?.complete + (dataTotalTab?.end || 0);
									} else if (status == "is_purchase_order_completed") {
										total = dataTotalTab?.purchase_order_complete;
									} else if (!!status) {
										total = dataTotalTab?.[status];
									}

									const icon = status == "DIF_AFTER_IMPORT" ? (
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width="14"
											height="14"
											fill="currentColor"
											className="text-danger tw-mr-2"
											viewBox="0 0 16 16"
										>
											<path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
										</svg>
									) : null;

									const label = (
										<>
											<span>{title}</span>
											{loadingCount ? <span className="tw-ml-2 tw-mr-2 spinner spinner-primary"/> : <span className="tw-ml-1">{`(${total || 0})`}</span>}
										</>
									);

									return {
										value: status,
										label: label,
										icon: icon,
										isActive: () => params?.status ? status == params?.status : status == "new",
										onClick: () => {
											history.push(
												`/products/warehouse-bill/list?${queryString.stringify({
													...params,
													page: 1,
													status: status,
													sub_status: defaultChild?.status,
												})}`
											);
										},
									};
								})}
							/>
							<div>
								{type != "out" && TAB_STATUS_IN?.find((tab) => tab?.status == (params?.status || ""))?.children?.length > 0 && (
									<div className="d-flex justify-content-between">
										<div
											className="d-flex flex-wrap py-2"
											style={{
												gap: 20,
												marginBottom: "5px",
											}}
										>
											{TAB_STATUS_IN?.find((tab) => tab?.status == (params?.status || ""))?.children?.map((sub_status, index) => {
												let total = dataTotalTab?.complete;
												if (sub_status?.status == "end") {
													total = dataTotalTab?.end;
												}
												const isActiveSub = sub_status?.status == params?.sub_status;
												return (
													<span
														key={`sub-status-order-${index}`}
														className="py-2 px-6 d-flex justify-content-between align-items-center"
														style={{
															borderRadius: 20,
															background: !!isActiveSub ? "#ff6d49" : "#828282",
															color: "#fff",
															cursor: "pointer",
														}}
														onClick={() => {
															if (sub_status?.status != "complete") {
																setIds([]);
															}
															history.push(`${location?.pathname}?${queryString.stringify(omit({ ...params, page: 1, sub_status: sub_status?.status }))}`);
														}}
													>
														{sub_status?.title}
														<span className="ml-1">{`(${total})`}</span>
													</span>
												);
											})}
										</div>
										{params?.sub_status == "complete" && (
											<div className="d-flex align-items-center mt-2 mb-4">
												<div className="mr-4 text-primary" style={{ fontSize: 14 }}>
													{formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
												</div>
												<AuthorizationWrapper keys={['warehouse_bill_in_approve']}>
													<Button
														// type="button"
														// variant="primary"
														// size="large"
														disabled={ids?.length == 0}
														// style={{ width: "max-content" }}
														// className="px-4"
														onClick={async () => {
															let { data: dataWarehouseUserEndBill } = await warehouseUserEndBill({
																variables: {
																	ids: ids?.map((item) => +item?.id),
																},
															});
															if (dataWarehouseUserEndBill?.warehouseUserEndBill?.success) {
																setDataResult({
																	total: ids?.length,
																	totalError: dataWarehouseUserEndBill?.warehouseUserEndBill?.data?.errors?.length,
																	errors: dataWarehouseUserEndBill?.warehouseUserEndBill?.data?.errors,
																});
															} else {
																addToast(dataWarehouseUserEndBill?.warehouseUserEndBill?.message || formatMessage({ defaultMessage: "Hoàn thành phiếu thất bại" }), {
																	appearance: "error",
																});
															}
														}}
													>
														{formatMessage({ defaultMessage: "Hoàn thành hàng loạt" })}
													</Button>
												</AuthorizationWrapper>
											</div>
										)}
									</div>
								)}
							</div>
						</div>
					</div>
				</Card>

				<TableBasic
					columns={columns}
					data={warehouseBills}
					renderBody={renderBody}
					loading={loading}
					error={error}
					refetch={refetch}
					headerSticky
					enableHorizontalScroll={true}
					// headerStickyTop={params?.sub_status == "complete" ? 160 : 110}
					// emptyMessage={formatMessage({ defaultMessage: "Chưa có dữ liệu" })}
				/>
	
			</div>
		</>
	);
};

export default memo(WarehouseBillTable);
