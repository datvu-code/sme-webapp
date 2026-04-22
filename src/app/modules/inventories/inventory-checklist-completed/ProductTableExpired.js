import React, { memo, useMemo, useCallback, Fragment, useState, useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import Pagination from "../../../../components/Pagination";
import { useHistory, useLocation, useParams } from "react-router-dom";
import queryString from "querystring";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { useInventoryUIContext } from "../InventoriesUIContext";
import * as Yup from "yup";
import { useIntl } from "react-intl";
import query_checklistGetItems from "../../../../graphql/query_checklistGetItems";
import query_checklistGetCountItems from "../../../../graphql/query_checklistGetCountItems";
import ProductRowExpired from "./ProductRowExpired";

const calculateRowSpan = (data, key) => {
	const rowSpanMap = {};
	let lastValue = null;
	let spanCount = 0;

	data.forEach((item, index) => {
		if (item?.[key] !== lastValue) {
			if (spanCount > 0) {
				rowSpanMap[lastValue] = spanCount;
			}
			lastValue = item[key];
			spanCount = 1;
		} else {
			spanCount++;
		}
	});

	if (spanCount > 0) {
		rowSpanMap[lastValue] = spanCount;
	}

	return rowSpanMap;
};

const InventoryChecklistTableExpired = ({ formikProps, warehouseId, brandId }) => {
	const params = queryString.parse(useLocation().search.slice(1, 100000));
	const location = useLocation();
	const { setProductEditSchema } = useInventoryUIContext();
	const { formatMessage } = useIntl();
	const paramsLink = useParams();
	const history = useHistory();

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

	const states = useMemo(() => {
		if (params?.status == "notyet") {
			return [0];
		}
		if (params?.status == "lech") {
			return [2];
		}
		if (params?.status == "khop") {
			return [1];
		}
		return [0, 1, 2];
	}, [params?.status]);
	const { data, loading, error, refetch } = useQuery(query_checklistGetItems, {
		variables: {
			limit,
			offset: (page - 1) * limit,
			id: Number(paramsLink.id),
			search_fields: ["variant.name", "variant.sku", "product.name", "product.sku"],
			search: params?.name?.trim(),
			states: states,
		},
		fetchPolicy: "cache-and-network",
	});

	const { data: dataCount, loading: loadingCount } = useQuery(query_checklistGetCountItems, {
		variables: {
			id: Number(paramsLink.id),
			search_fields: ["variant.name", "variant.sku", "product.name", "product.sku"],
			search: params?.name?.trim(),
		},
		fetchPolicy: "cache-and-network",
	});

	let totalRecord = useMemo(() => {
		if (!dataCount?.checklistGetCountItems) return 0;
		if (params?.status == "notyet") {
			return dataCount?.checklistGetCountItems?.notChecked;
		}
		if (params?.status == "lech") {
			return dataCount?.checklistGetCountItems?.unmatched;
		}
		if (params?.status == "khop") {
			return dataCount?.checklistGetCountItems?.matched;
		}
		return dataCount?.checklistGetCountItems?.total;
	}, [params?.status, dataCount]);
	let totalPage = Math.ceil(totalRecord / limit);

	useEffect(() => {
		if (!!data?.checklistGetItems) {
			let validateSchema = {};
			let values = {};
			for (let i = 0; i < data?.checklistGetItems.length; i++) {
				let checklist_product = data?.checklistGetItems[i];
				checklist_product?.items?.forEach((product) => {
                    console.log(product)
					values[`stock-${product.id}-qty`] = product.stock_draft == null || product.stock_draft == undefined ? undefined : product.stock_draft;
					values[`stock-${product.id}-note`] = product.note || undefined;

					validateSchema[`stock-${product.id}-qty`] = Yup.number()
						.required(formatMessage({ defaultMessage: "Vui lòng nhập số lượng thực tế" }))
						.min(0, formatMessage({ defaultMessage: "Số lượng sản phẩm tối thiểu 0" }))
						.max(100000000, formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 100,000,000" }));
					validateSchema[`stock-${product.id}-note`] = Yup.string()
						.max(255, formatMessage({ defaultMessage: "Ghi chú tối đa 255 ký tự" }))
						.notRequired();
				});
			}
			formikProps.setValues(values);
			setProductEditSchema(Yup.object().shape(validateSchema));
		}
	}, [data?.checklistGetItems]);

	const getQuantity = useCallback(
		(status) => {
			if (status == "notyet") {
				return dataCount?.checklistGetCountItems?.notChecked || 0;
			} else if (status == "khop") {
				return dataCount?.checklistGetCountItems?.matched || 0;
			} else if (status == "lech") {
				return dataCount?.checklistGetCountItems?.unmatched || 0;
			} else {
				return dataCount?.checklistGetCountItems?.total || 0;
			}
		},
		[data]
	);

	const flattenedItems = data?.checklistGetItems?.flatMap((checklistItem) => {
		return checklistItem?.items?.map((item) => ({
			...item,
			product: checklistItem?.product,
			variant: checklistItem?.variant,
			variant_id: checklistItem?.variant?.id,
		}));
	});

	const rowSpanMap = calculateRowSpan(flattenedItems || [], "variant_id");
	return (
		<>
			{<LoadingDialog show={loading || loadingCount} />}
			<div
				style={{
					boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
					borderBottomLeftRadius: 6,
					borderBottomRightRadius: 6,
					borderTopRightRadius: 6,
					minHeight: 300,
				}}
			>
				<div className="d-flex w-100 mt-8" style={{ position: "sticky", top: 45, background: "#fff", zIndex: 10 }}>
					<div style={{ flex: 1, flexDirection: "column" }}>
						<div style={{ flex: 1 }} className="row">
							<div className="col-4 input-icon pr-1">
								<input
									type="text"
									className="form-control"
									placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
									style={{ height: 40 }}
									onBlur={(e) => {
										history.push(`${location.pathname}?name=${e.target.value}`);
									}}
									defaultValue={params.name || ""}
									onKeyDown={(e) => {
										if (e.keyCode == 13) {
											history.push(`${location.pathname}?name=${e.target.value}`);
										}
									}}
								/>
								<span>
									<i className="flaticon2-search-1 icon-md ml-6"></i>
								</span>
							</div>
						</div>
						<ul className="nav nav-tabs" id="myTab" role="tablist" style={{ borderBottom: "none", marginTop: 8 }}>
							{[
								{
									title: formatMessage({ defaultMessage: "Tất cả" }),
									status: "all",
								},
								{
									title: formatMessage({ defaultMessage: "Khớp" }),
									status: "khop",
								},
								{
									title: formatMessage({ defaultMessage: "Lệch" }),
									status: "lech",
								},
							].map((_tab, index) => {
								const isActive = _tab.status == (params.status || "all");
								return (
									<li key={`tab-order-${index}`} className="nav-item">
										<a
											className={`nav-link font-weight-normal ${isActive ? "active" : ""}`}
											style={{ fontSize: "13px" }}
											onClick={() => {
												history.push(
													`/products/inventory/completed/${Number(paramsLink.id)}?${queryString.stringify({
														...params,
														page: 1,
														status: _tab.status,
													})}`
												);
											}}
										>
											{_tab.title}
											{`(${getQuantity(_tab?.status)})`}
										</a>
									</li>
								);
							})}
						</ul>
					</div>
				</div>
				<table className="table table-borderless product-list table-vertical-center fixed">
					<thead
						style={{
							position: "sticky",
							top: 127,
							background: "#F3F6F9",
							fontWeight: "bold",
							fontSize: "14px",
							borderRight: "1px solid #d9d9d9",
							borderLeft: "1px solid #d9d9d9",
						}}
					>
						<tr className="font-size-lg">
							<th style={{ fontSize: "14px" }} width="25%">
								{formatMessage({ defaultMessage: "Sản phẩm" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px",  maxWidth: 70, width: 70, minWidth: 70 }}>
								{formatMessage({ defaultMessage: "ĐVT" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px", maxWidth: 100, width: 100, minWidth: 100 }}>
								{formatMessage({ defaultMessage: "Hạn sử dụng" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px", maxWidth: 100, width: 100, minWidth: 100 }}>
								{formatMessage({ defaultMessage: "Tồn thực tế" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px", maxWidth: 300, width: 300, minWidth: 300 }}>
								{formatMessage({ defaultMessage: "Số lượng thực tế" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px", maxWidth: 120, width: 120, minWidth: 120 }}>
								{formatMessage({ defaultMessage: "Lệch" })}
							</th>
							<th className="text-center" style={{ fontSize: "14px" }}>
								{formatMessage({ defaultMessage: "Ghi chú" })}
							</th>
						</tr>
					</thead>
					<tbody>
						{loading && (
							<div className="text-center w-100 mt-4" style={{ position: "absolute" }}>
								<span className="ml-3 spinner spinner-primary"></span>
							</div>
						)}
						{!!error && !loading && (
							<div className="w-100 text-center mt-8" style={{ position: "absolute" }}>
								<div className="d-flex flex-column justify-content-center align-items-center">
									<i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }}></i>
									<p className="mb-6">{formatMessage({ defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu" })}</p>
									<button
										className="btn btn-primary btn-elevate"
										style={{ width: 100 }}
										onClick={(e) => {
											e.preventDefault();
											refetch();
										}}
									>
										{formatMessage({ defaultMessage: "Tải lại" })}
									</button>
								</div>
							</div>
						)}
						{!error &&
							flattenedItems?.map((checklistItem) => {
								const rowSpan = rowSpanMap[checklistItem.variant_id] || 0;
								if (rowSpanMap[checklistItem.variant_id] > 0) {
									rowSpanMap[checklistItem.variant_id] = 0;
								}
								return <ProductRowExpired key={`product-row-${checklistItem.id}`} product={checklistItem} rowSpan={rowSpan} />;
							})}
						{!error && flattenedItems?.length == 0 && (
							<div className="w-100 text-center mt-8" style={{ position: "absolute" }}>
								<div className="d-flex flex-column justify-content-center align-items-center">
									<p className="mb-6">{formatMessage({ defaultMessage: "Chưa có sản phẩm nào" })}</p>
								</div>
							</div>
						)}
					</tbody>
				</table>
				{!error && (
					<Pagination
						page={page}
						totalPage={totalPage}
						loading={loading}
						limit={limit}
						totalRecord={totalRecord}
						count={data?.checklistGetItems?.length}
						basePath={`/products/inventory/completed/${Number(paramsLink.id)}`}
						emptyTitle=""
					/>
				)}
			</div>
			<div className="d-flex justify-content-end  mt-10">
				<button
					className="btn btn-secondary mr-2"
					style={{ width: 150 }}
					onClick={(e) => {
						e.preventDefault();
						history.push("/products/inventory/list?status=complete");
					}}
				>
					{formatMessage({ defaultMessage: "Quay lại" })}
				</button>
			</div>
		</>
	);
};

export default memo(InventoryChecklistTableExpired);
