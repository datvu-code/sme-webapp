import { useMutation, useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { Fragment, memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import SVG from "react-inlinesvg";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useSubheader } from "../../../../_metronic/layout";
import mutate_warehouseConfirmBill from "../../../../graphql/mutate_warehouseConfirmBill";
import mutate_warehouseApproveBill from "../../../../graphql/mutate_warehouseApproveBill";
import mutate_warehousePrint from "../../../../graphql/mutate_warehousePrint";
import mutate_warehouseInboundBillPrint from "../../../../graphql/mutate_warehouseInboundBillPrint";
import HtmlPrint from "../../Order/HtmlPrint";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import ModalDeleteWarehouseBill from "../dialogs/ModalDeleteWarehouseBill";
import ModalUploadFile from "../dialogs/ModalUploadFile";
import WarehouseBillFilter from "./WarehouseBillFilter";
import WarehouseBillTabs from "./WarehouseBillTabs";
import WarehouseBillTable from "./WarehouseBillTable";
import mutate_warehouseUserCancelBill from "../../../../graphql/mutate_warehouseUserCancelBill";
import { useIntl } from "react-intl";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import WarehouseBillTableKiotViet from "./WarehouseBillTableKiotViet";
import Pagination from "../../../../ui/common/Pagination";
import query_sme_suppliers from "../../../../graphql/query_sme_suppliers";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import mutate_warehouseUserEndBill from "../../../../graphql/mutate_warehouseUserEndBill";

const WarehouseBillList = () => {
	const { formatMessage } = useIntl();
	const location = useLocation();
	const history = useHistory();
	const { addToast } = useToasts();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { setBreadcrumbs } = useSubheader();
	useLayoutEffect(() => {
		setBreadcrumbs([
			{
				title: formatMessage({ defaultMessage: "Xuất nhập" }),
			},
		]);
	}, []);

	const [showUploadFile, setShowUploadFile] = useState(false);
	const [currentIdDelete, setCurrentIdDelete] = useState(null);
	const [html, setHtml] = useState(false);
	const [namePrint, setNamePrint] = useState("");
	const [pagination, setPagination] = useState(null);

	const typeWarehouseBill = params?.type || "in";
	const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
		variables: {
			context: "order",
		},
		fetchPolicy: "cache-and-network",
	});

	const [confirmWarehouseBill, { loading: loadingWarehouseConfirmBill }] = useMutation(mutate_warehouseConfirmBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBillByStatus", "userListWarehouseBills", 'userCountWarehouseBill'],
	});

	const [approveWarehouseBill, { loading: loadingWarehouseApproveBill }] = useMutation(mutate_warehouseApproveBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBillByStatus", "userListWarehouseBills", 'userCountWarehouseBill'],
	});

	const [mutateCancel, { loading: loadingCancelBill }] = useMutation(mutate_warehouseUserCancelBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBillByStatus", "userListWarehouseBills", 'userCountWarehouseBill'],
	});

	const [warehouseUserEndBill, { loading: loadingWarehouseUserEndBill }] = useMutation(mutate_warehouseUserEndBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBillByStatus", "userListWarehouseBills", 'userCountWarehouseBill'],
	});

	const [printWarehouseBill, { loading: loadingWarehousePrintBill }] = useMutation(mutate_warehousePrint, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "userCountWarehouseBillByStatus", "userListWarehouseBills", 'userCountWarehouseBill'],
	});

	const [printInboundWarehouseBill, { loading: loadingPrintInboundBill }] = useMutation(mutate_warehouseInboundBillPrint);

	const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
		fetchPolicy: "cache-and-network",
		variables: {
			where: {
				status: { _eq: 10 },
			},
		},
	});

	const { data: dataBrand } = useQuery(query_sme_brands, {
		fetchPolicy: "cache-and-network",
	});

	const { data: dataSupplier } = useQuery(query_sme_suppliers, {
		fetchPolicy: "cache-and-network",
	});

	const create_time = useMemo(() => {
		try {
			if (!params.gt || !params.lt) return {};
			if (params?.type == "out" && params?.date_search_type == "printed_date") {
				return {
					printed_date: {
						_gt: +params?.gt,
						_lt: +params?.lt,
					},
				};
			}

			if (params?.date_search_type == "processed_at") {
				let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000).toISOString());
				return {
					processed_at: {
						_gt: rangeTimeConvert[0],
						_lt: rangeTimeConvert[1],
					},
				};
			}

			let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000).toISOString());
			return {
				create_time: {
					_gt: rangeTimeConvert[0],
					_lt: rangeTimeConvert[1],
				},
			};
		} catch (error) {
			return {};
		}
	}, [params?.gt, params?.lt, params?.date_search_type, params?.type, params?.status]);

	const type = useMemo(() => {
		try {
			return {
				type: { _eq: params?.type || "in" },
			};
		} catch (error) {
			return {};
		}
	}, [params?.type]);

	const search_type = useMemo(() => {
		return params?.search_type || "code";
	}, [params?.search_type]);

	const search_text = useMemo(() => {
		return params?.q || "";
	}, [params?.q]);

	const protocol = useMemo(() => {
		try {
			if (!params?.protocol) return {};

			return {
				protocol: {
					_eq: params?.protocol,
				},
			};
		} catch (error) {
			return {};
		}
	}, [params?.protocol]);

	const warehouse = useMemo(() => {
		try {
			if (!params?.warehouseId) return;

			return {
				sme_warehouse_id: {
					_eq: +params?.warehouseId,
				},
			};
		} catch (error) {
			return {};
		}
	}, [params?.warehouseId]);

	const status = useMemo(() => {
		try {

			if (!params.status) {
				return {
					status: {
						_eq: "new",
					},
				};
			}
			if (!!params?.sub_status) {
				return {
					status: {
						_eq: params.sub_status,
					},
				};
			}
			if (params.status == 'is_purchase_order_completed') {
				return {};
			}
			return {
				status: {
					_eq: params.status,
				},
			};
		} catch (error) {
			return {};
		}
	}, [params?.status, params?.sub_status, params?.type]);

	const store_id = useMemo(() => {
		try {
			if (params?.store) {
				return {
					store_id: {
						_in: params?.store?.split(",")?.map((item) => +item),
					},
				};
			}
			return {};
		} catch (error) {
			return {};
		}
	}, [params?.store, dataStore]);
	const sme_brand_id = useMemo(() => {
		try {
			if (params?.brands) {
				return {
					sme_brand_id: {
						_in: params?.brands?.split(",")?.map((item) => +item),
					},
				};
			}
			return {};
		} catch (error) {
			return {};
		}
	}, [params?.brands]);

	let whereCondition = useMemo(() => {
		return {
			...create_time,
			...status,
			...type,
			...protocol,
			...warehouse,
			...store_id,
			...sme_brand_id,
			search_text,
			search_type,
		};
	}, [create_time, type, status, warehouse, protocol, store_id, sme_brand_id, search_text, search_type]);

	const onWarehouseConfirmBill = useCallback(
		async (id) => {
			if (typeWarehouseBill === "in") {
				let { data } = await approveWarehouseBill({
					variables: { id },
				});
				if (data?.warehouseApproveBill?.success) {
					addToast(formatMessage({ defaultMessage: `Duyệt phiếu nhập kho thành công` }), { appearance: "success" });
					history.push(`/products/warehouse-bill/in/${id}`);
				} else {
					addToast(data?.warehouseApproveBill?.message || formatMessage({ defaultMessage: `Duyệt phiếu nhập kho thất bại` }), { appearance: "error" });
				}
			} else {
				let { data } = await confirmWarehouseBill({
					variables: { id },
				});
				if (data?.warehouseConfirmBill?.success) {
					addToast(formatMessage({ defaultMessage: `Duyệt phiếu xuất kho thành công` }), { appearance: "success" });
					history.push(`/products/warehouse-bill/${typeWarehouseBill}/${id}`);
				} else {
					addToast(data?.warehouseConfirmBill?.message || formatMessage({ defaultMessage: `Duyệt phiếu xuất kho thất bại` }), { appearance: "error" });
				}
			}
		},
		[typeWarehouseBill]
	);

	const onWarehouseCancelBill = async (id) => {
		let { data } = await mutateCancel({
			variables: { id },
		});

		if (data?.warehouseUserCancelBill?.success) {
			addToast(formatMessage({ defaultMessage: `Hủy phiếu xuất kho thành công` }), { appearance: "success" });
			history.push(`/products/warehouse-bill/${typeWarehouseBill}/${id}`);
		} else {
			addToast(data?.warehouseConfirmBill?.message || formatMessage({ defaultMessage: `Hủy phiếu xuất kho thất bại` }), { appearance: "error" });
		}
	};

	const onWarehouseCompleteBill = async (id) => {
		let { data } = await warehouseUserEndBill({
			variables: {
				ids: [id],
			},
		});

		if (data?.warehouseUserEndBill?.success && data?.warehouseUserEndBill?.data?.errors?.length == 0) {
			addToast(formatMessage({ defaultMessage: `Hoàn thành phiếu nhập kho thành công` }), { appearance: "success" });
			history.push(`/products/warehouse-bill/in/${id}`);
		} else {
			addToast(data?.warehouseUserEndBill?.message || data?.warehouseUserEndBill?.data?.errors?.[0]?.message || formatMessage({ defaultMessage: `Hoàn thành phiếu nhập kho thất bại` }), {
				appearance: "error",
			});
		}
	};

	const onWarehousePrintBill = useCallback(
		async (id) => {
			if (typeWarehouseBill == "in") {
				let { data } = await printInboundWarehouseBill({
					variables: { id },
				});

				if (data?.warehouseInboundBillPrint?.success) {
					setHtml(data?.warehouseInboundBillPrint?.data);
					setNamePrint(`${formatMessage({ defaultMessage: "Phiêu_nhập_kho" })}`);
				} else {
					addToast(formatMessage({ defaultMessage: `In phiếu nhập kho thất bại` }), { appearance: "error" });
				}
			} else {
				let { data } = await printWarehouseBill({
					variables: { id },
				});

				if (data?.warehousePrint?.success) {
					setHtml(data?.warehousePrint?.data);
					setNamePrint(typeWarehouseBill == "in" ? `${formatMessage({ defaultMessage: "Phiêu_nhập_kho" })}` : `${formatMessage({ defaultMessage: "Phiêu_xuất_kho" })}`);
				} else {
					addToast(typeWarehouseBill == "in" ? formatMessage({ defaultMessage: `In phiếu nhập kho thất bại` }) : formatMessage({ defaultMessage: `In phiếu xuất kho thất bại` }), {
						appearance: "error",
					});
				}
			}
		},
		[typeWarehouseBill]
	);

	return (
		<Fragment>
			<Helmet titleTemplate={`${formatMessage({ defaultMessage: "Xuất nhập" })} - UpS`} defaultTitle={`${formatMessage({ defaultMessage: "Xuất nhập" })} - UpS`}>
				<meta name="description" content={`${formatMessage({ defaultMessage: "Xuất nhập" })} - UpS`} />
			</Helmet>

			<LoadingDialog show={loadingWarehouseConfirmBill || loadingWarehousePrintBill || loadingCancelBill || loadingWarehouseApproveBill} />

			{html && namePrint && <HtmlPrint setNamePrint={setNamePrint} html={html} setHtml={setHtml} namePrint={namePrint} />}

			<ModalUploadFile type={typeWarehouseBill} dataBrand={dataBrand} show={showUploadFile} onHide={() => setShowUploadFile(false)} />

			<ModalDeleteWarehouseBill id={currentIdDelete} type={typeWarehouseBill} onHide={() => setCurrentIdDelete(null)} />

			<div className="tw-flex tw-flex-col tw-gap-4">
				<WarehouseBillTabs />

				<WarehouseBillFilter onShowUploadFile={() => setShowUploadFile(true)} whereCondition={whereCondition} dataStore={dataStore} />

				{params?.type != "kiotviet" && params?.type != "vietful" && (
					<WarehouseBillTable
						whereCondition={whereCondition}
						onDelete={(id) => setCurrentIdDelete(id)}
						onConfirm={(id) => onWarehouseConfirmBill(id)}
						onPrint={(id) => onWarehousePrintBill(id)}
						onCancel={(id) => onWarehouseCancelBill(id)}
						onComplete={(id) => onWarehouseCompleteBill(id)}
						type={params?.type || "in"}
						dataStore={dataStore}
						dataWarehouse={dataWarehouse}
						onPaginationChange={setPagination}
					/>
				)}
				{params?.type == "kiotviet" && <WarehouseBillTableKiotViet />}
				{params?.type != "kiotviet" && params?.type != "vietful" && pagination && <Pagination {...pagination} />}
			</div>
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
				</span>{" "}
			</div>
		</Fragment>
	);
};

export default memo(WarehouseBillList);
