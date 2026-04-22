import React, { useState, useMemo } from "react";
import _ from "lodash";
import { useProductsUIContext } from "../../ProductsUIContext";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useQuery } from "@apollo/client";
import query_sme_product_status from "../../../../../graphql/query_sme_product_status";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import Card from "../../../../../ui/common/Card";
import { ReSelectStandalone, Input } from "../../../../../ui/common";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import query_smeWarehouse from "../../../../../graphql/query_smeWarehouse";
import query_sme_catalog_category from "../../../../../graphql/query_sme_catalog_category";

export function ProductsFilter() {
	const location = useLocation();
	const history = useHistory();
	const { addToast } = useToasts();
	const { formatMessage } = useIntl();
	const params = queryString.parse(location.search.slice(1, 100000));
	const [valueInput, setValueInput] = useState("");
	// Products UI Context
	const { ids, setIds, optionsProductTag } = useProductsUIContext();

	const OPTIONS_TYPE_PRODUCT = [
		{ value: "manual", label: formatMessage({ defaultMessage: "Thường" }) },
		{ value: "combo", label: formatMessage({ defaultMessage: "Combo" }) },
		{ value: "is_multi_unit", label: formatMessage({ defaultMessage: "Nhiều ĐVT" }) },
	];

	useMemo(() => {
		if (!!params?.name) {
			setValueInput(params?.name);
		} else {
			setValueInput("");
		}
	}, [params?.name, params?.status]);
	const { loading, data } = useQuery(query_smeWarehouse);

	const { data: statusData } = useQuery(query_sme_product_status);

	const { data: dataCategory } = useQuery(query_sme_catalog_category);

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

	const optionCategory = useMemo(() => {
		if (!dataCategory?.sme_catalog_category?.length) return [];
		let _options = dataCategory?.sme_catalog_category?.map((cate) => {
			return { label: cate.name, value: cate.id };
		});
		return _options;
	}, [dataCategory]);

	const activeStatus = statusData?.sme_product_status?.filter((status) => status?.status);

	const currentBrand = useMemo(() => {
		if (!params?.brands) return null;
		return optionBrands?.find((o) => String(o.value) === params.brands) || null;
	}, [params?.brands, optionBrands]);

	const optionsWarehouse = useMemo(() => {
		return data?.smeWarehouse?.data?.map((item) => ({ label: item?.name, value: item?.id })) || [];
	}, [data?.smeWarehouse?.data]);

	return (
		<Card className="tw-mt-4 tw-pb-0">
			<div className="form-group row d-flex align-items-end" style={{ marginBottom: 8 }}>
				<div className="col-3">
					<Input
						type="text"
						leftIcon={
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<circle cx="11" cy="11" r="8"></circle>
								<path d="m21 21-4.35-4.35"></path>
							</svg>
						}
						value={valueInput}
						onChange={(e) => setValueInput(e.target.value)}
						placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}						
						size="default"
						onBlur={() => {
							history.push(
								`/products/stocks?${queryString.stringify({
									...params,
									page: 1,
									name: valueInput,
								})}`
							);
						}}
						onKeyDown={(e) => {
							if (e.keyCode == 13) {
								history.push(
									`/products/stocks?${queryString.stringify({
										...params,
										page: 1,
										name: valueInput,
									})}`
								);
							}
						}}
					/>
				</div>

				<div className="col-3 tw-px-2" style={{ display: "flex", alignItems: "center", zIndex: 11 }}>
					<span className="tw-mr-2">{formatMessage({ defaultMessage: "Nhãn hàng" })}</span>
					<div style={{ flex: 1 }}>
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Tất cả" })}
							options={optionBrands}
							value={currentBrand}
							isClearable
							isLoading={loadingBrand}
							onChange={(values) => {
								if (!values) {
									history.push(`/products/stocks?${queryString.stringify(_.omit({ ...params }, ["brands"]))}`);
									return;
								}
								history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, brands: values.value })}`);
							}}
						/>
					</div>
				</div>

				<div className="col-3 tw-px-2" style={{ display: "flex", alignItems: "center", zIndex: 11 }}>
					<span className="tw-mr-2">{formatMessage({ defaultMessage: "Kho" })}</span>
					<div style={{ flex: 1 }}>
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Tất cả" })}
							isClearable
							options={optionsWarehouse}
							value={optionsWarehouse?.find((o) => o.value == params?.warehouseid) || null}
							isLoading={loading}
							onChange={(values) => {
								if (!values) {
									history.push(`/products/stocks?${queryString.stringify(_.omit({ ...params }, ["warehouseid"]))}`);
									return;
								}
								history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, warehouseid: values.value })}`);
							}}
						/>
					</div>
				</div>

				{params?.status != "defective" && (
					<div className="col-3 tw-px-2" style={{ display: "flex", alignItems: "center", zIndex: 96 }}>
						<span className="tw-mr-2">{formatMessage({ defaultMessage: "Loại sản phẩm" })}</span>
						<div style={{ flex: 1 }}>
							<ReSelectStandalone
								placeholder={formatMessage({ defaultMessage: "Tất cả" })}
								isClearable
								options={OPTIONS_TYPE_PRODUCT}
								value={_.find(OPTIONS_TYPE_PRODUCT, (_item) => _item?.value == params?.typeProduct) || null}
								onChange={(values) => {
									if (!values) {
										history.push(`/products/stocks?${queryString.stringify(_.omit({ ...params }, ["typeProduct"]))}`);
										return;
									}
									history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, typeProduct: values.value })}`);
								}}
							/>
						</div>
					</div>
				)}

				{params?.status == "defective" && (
					<div className="col-3 tw-px-2" style={{ display: "flex", alignItems: "center", zIndex: 96 }}>
						<span className="tw-mr-2">{formatMessage({ defaultMessage: "Trạng thái sản phẩm" })}</span>
						<div style={{ flex: 1 }}>
							<ReSelectStandalone
								placeholder={formatMessage({ defaultMessage: "Tất cả" })}
								isClearable
								options={activeStatus?.map((item) => ({ label: item?.name, value: item?.id })) || []}
								value={(activeStatus?.map((item) => ({ label: item?.name, value: item?.id })) || []).find((o) => o.value == params?.products_status) || null}
								onChange={(values) => {
									if (!values) {
										history.push(`/products/stocks?${queryString.stringify(_.omit({ ...params }, ["products_status"]))}`);
										return;
									}
									history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, products_status: values.value })}`);
								}}
							/>
						</div>
					</div>
				)}
			</div>
			<div className="row">
				<div className="col-3 tw-px-2" style={{ display: "flex", alignItems: "center", zIndex: 96 }}>
					<span className="tw-mr-2">{formatMessage({ defaultMessage: "Danh mục hàng hoá" })}</span>
					<div style={{ flex: 1 }}>
						<ReSelectStandalone
							placeholder={formatMessage({ defaultMessage: "Tất cả" })}
							isClearable
							isMulti
							options={optionCategory}
							value={_.filter(optionCategory, (_item) => params?.category?.split(",")?.includes(`${_item?.value}`)) || []}
							onChange={(values) => {
								if (!values?.length) {
									history.push(`/products/stocks?${queryString.stringify(_.omit({ ...params }, ["category"]))}`);
									return;
								}
								history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, category: values?.map((item) => item?.value)?.join(",") })}`);
							}}
						/>
					</div>
				</div>
			</div>
		</Card>
	);
}
