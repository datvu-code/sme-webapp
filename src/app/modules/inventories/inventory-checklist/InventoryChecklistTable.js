import React, { memo, useMemo, useCallback, Fragment, useState, useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import query_sme_inventory_checklists from "../../../../graphql/query_sme_inventory_checklists";
import { Modal } from "react-bootstrap";
import mutate_inventoryChecklistDelete from "../../../../graphql/mutate_inventoryChecklistDelete";
import { useToasts } from "react-toast-notifications";
import ModalUploadFileComplete from "../inventory-checklist-processing/ModalUploadFileComplete";
import ModalInventoryError from "./ModalInventoryError";
import ModalFileUploadResults from "./ModalFileUploadResults";
import InventoryCount from "./InventoryCount";
import { useIntl } from "react-intl";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import { TableBasic } from "../../../../ui/common";
import Tab from "../../../../ui/common/Tab";
import { Link } from "react-router-dom";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { formatNumberToCurrency } from "../../../../utils";
import dayjs from "dayjs";
import { METHOD_TYPE } from "../InventoriesHelper";
import mutate_inventoryChecklistUpdateStatus from "../../../../graphql/mutate_inventoryChecklistUpdateStatus";

const InventoryChecklistTable = ({ whereCondition, onPaginationProps }) => {
	const { formatMessage } = useIntl();
	const STATUS = [
		{
			title: formatMessage({ defaultMessage: "Chờ kiểm kho" }),
			status: "new",
		},
		{
			title: formatMessage({ defaultMessage: "Đang kiểm kho" }),
			status: "processing",
		},
		{
			title: formatMessage({ defaultMessage: "Đã hoàn tất" }),
			status: "complete",
		},
	];

	const params = queryString.parse(useLocation().search.slice(1, 100000));
	const history = useHistory();
	const [showConfirm, setShowConfirm] = useState(false);
	const [checklistidComplete, setChecklistidComplete] = useState(null);
	const [uploadFile, setUploadFile] = useState(false);

	const [dataError, setDataError] = useState(null);
	const [dataResults, setDataResults] = useState(null);

	const { data: dataWarehouse } = useQuery(query_smeWarehouse);
	const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
		fetchPolicy: "cache-and-network",
	});

	const [inventoryChecklistDelete] = useMutation(mutate_inventoryChecklistDelete, {
		awaitRefetchQueries: true,
		refetchQueries: ["sme_inventory_checklists"],
	});
	const [inventoryChecklistUpdateStatus] = useMutation(mutate_inventoryChecklistUpdateStatus);
	const { addToast } = useToasts();

	const _deleteChecklist = async (id) => {
		setShowConfirm({
			message: formatMessage({ defaultMessage: "Bạn có muốn xóa không ?" }),
			params: id,
		});
	};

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

	const { data, loading, error, refetch } = useQuery(query_sme_inventory_checklists, {
		variables: {
			limit,
			offset: (page - 1) * limit,
			where: whereCondition,
		},
		fetchPolicy: "cache-and-network",
	});

	let totalRecord = data?.sme_inventory_checklists_aggregate?.aggregate?.count || 0;
	let totalPage = Math.ceil(totalRecord / limit);

	const paginationProps = useMemo(
		() =>
			!error
				? {
					page,
					totalPage,
					limit,
					totalRecord,
					count: data?.sme_inventory_checklists?.length || 0,
					loading,
					basePath: "/products/inventory/list",
					showOptions: true,
				}
				: null,
		[error, page, totalPage, limit, totalRecord, data?.sme_inventory_checklists?.length, loading]
	);

	useEffect(() => {
		if (typeof onPaginationProps === "function") {
			onPaginationProps(paginationProps);
		}
	}, [onPaginationProps, paginationProps]);

	const tabs = useMemo(() => STATUS.map((_tab) => {
		const { title, status } = _tab;
		return {
			value: status,
			label: (
				<>
					{title} (
					<InventoryCount
						whereCondition={{
							...whereCondition,
							status: { _eq: status },
						}}
					/>
					)
				</>
			),
			isActive: () => status == (params?.status || "new"),
			onClick: () => {
				history.push(
					`/products/inventory/list?${queryString.stringify({
						...params,
						page: 1,
						status: status,
					})}`
				);
			},
		};
	}), [STATUS, params, whereCondition, history]);

	const columns = useMemo(() => [
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Mã kiểm kho" })}
				</div>
			),
			key: 'code',
			width: '15%',
			render: (item, record) => record.code,
		},
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Kho" })}
				</div>
			),
			key: 'warehouse',
			width: '10%',
			render: (item, record) => {
				const warehouse = dataWarehouse?.smeWarehouse?.data?.find((item) => item?.id == record.sme_warehouse_id);
				return warehouse?.name || '--';
			},
		},
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Nhãn hàng" })}
				</div>
			),
			key: 'brand',
			width: '10%',
			render: (item, record) => {
				const brand = dataBrand?.sme_brands?.find((item) => item?.id == record.sme_brand_id);
				return brand?.name || '--';
			},
		},
		{
			title: (
				params?.status == "complete" ? formatMessage({ defaultMessage: "Sản phẩm đã kiểm" }) : formatMessage({ defaultMessage: "Sản phẩm cần kiểm" })
			),
			key: 'items',
			width: '15%',
			align: 'center',
			render: (item, record) => formatNumberToCurrency(record.items_aggregate?.aggregate?.count || 0),
		},
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Cách thức kiểm kho" })}
				</div>
			),
			key: 'method',
			width: '15%',
			render: (item, record) => {
				const method = METHOD_TYPE.find((item) => item?.value == record.method);
				return method?.label || '--';
			},
		},
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Thời gian" })}
				</div>
			),
			key: 'created_at',
			width: '15%',
			render: (item, record) => dayjs(record.created_at).format('DD/MM/YYYY[\n]HH:mm'),
		},
		{
			title: (
				<div className="d-flex align-items-center tw-justify-start">
					{formatMessage({ defaultMessage: "Thao tác" })}
				</div>
			),
			key: 'actions',
			width: '20%',
			render: (item, record) => {
				const updateChecklistStatus = async (status) => {
					let { data } = await inventoryChecklistUpdateStatus({
						variables: {
							checkListId: record.id || null,
							status: status
						}
					});
					if (data?.inventoryChecklistUpdateStatus?.success == 1) {
						addToast(formatMessage({ defaultMessage: 'Chuyển trạng thái phiếu kiểm kho thành công' }), { appearance: 'success' });
						history.push(`/products/inventory/list?${queryString.stringify({
							...params,
							page: 1,
							status: status
						})}`);
					} else {
						if (data?.inventoryChecklistUpdateStatus?.data?.error_items?.length > 0) {
							setDataError(data?.inventoryChecklistUpdateStatus);
						}
						addToast(data?.inventoryChecklistUpdateStatus?.message || formatMessage({ defaultMessage: "Chuyển trạng thái phiếu kiểm kho không thành công" }), { appearance: 'error' });
					}
				};

				switch (params?.status || 'new') {
					case 'new':
						return (
							<>
								<AuthorizationWrapper keys={['product_inventory_action']}>
									<span role="button" onClick={() => updateChecklistStatus('processing')} className='mr-2 text-primary-update'>{formatMessage({ defaultMessage: 'Bắt đầu' })}</span>
									<Link to={`/products/inventory/update/${record.id}`}>
										<span role="button" className='px-2 text-primary-update border-left border-right'>{formatMessage({ defaultMessage: 'Cập nhật' })}</span>
									</Link>
									<span role="button" onClick={() => _deleteChecklist(record.id)} className='ml-2 text-primary-update'>{formatMessage({ defaultMessage: 'Xóa' })}</span>
								</AuthorizationWrapper>
							</>
						);
					case 'processing':
						return (
							<>
								<AuthorizationWrapper keys={['product_inventory_action']}>
									<Link to={`/products/inventory/processing/${record.id}`}>
										<span role="button" className='mr-2 text-primary-update'>{formatMessage({ defaultMessage: 'Kiểm kho' })}</span>
									</Link>
									<span role="button" className='px-2 text-primary-update border-left border-right'
										onClick={e => {
											setUploadFile(true);
											setChecklistidComplete(record.id);
										}}
									>{formatMessage({ defaultMessage: 'Nhập excel' })}</span>
								</AuthorizationWrapper>
								<AuthorizationWrapper keys={['product_inventory_approve']}>
									<span role="button" onClick={() => updateChecklistStatus('complete')} className='ml-2 text-primary-update'>{formatMessage({ defaultMessage: 'Kết thúc' })}</span>
								</AuthorizationWrapper>
							</>
						);
					case 'complete':
						return (
							<AuthorizationWrapper keys={['product_inventory_detail']}>
								<Link to={`/products/inventory/completed/${record.id}`}>
									<span role="button" className='ml-2 text-primary-update'>{formatMessage({ defaultMessage: 'Chi tiết' })}</span>
								</Link>
							</AuthorizationWrapper>
						);
					default:
						return null;
				}
			},
		},
	], [formatMessage, params, dataWarehouse, dataBrand, _deleteChecklist, setChecklistidComplete, setUploadFile, setDataError, setDataResults, history, inventoryChecklistUpdateStatus, addToast]);

	return (
		<div>
			<div className="d-flex w-100 tw-px-4" style={{ marginBottom: '24px' }}>
				<div style={{ flex: 1 }}>
					<Tab tabs={tabs} />
				</div>
			</div>
			<Modal show={!!showConfirm} aria-labelledby="example-modal-sizes-title-lg" centered onHide={() => setShowConfirm(null)}>
				<Modal.Body className="overlay overlay-block cursor-default text-center">
					<div className="mb-4">{showConfirm?.message}</div>
					<div className="form-group mb-0 d-flex gap-2 justify-content-center">
						<button
							type="button"
							className="btn btn-secondary"
							onClick={() => setShowConfirm(null)}
							style={{ minWidth: 100, marginRight: 10 }}
						>
							{formatMessage({ defaultMessage: "Không" })}
						</button>
						<button
							type="button"
							className="btn btn-primary"
							onClick={async () => {
								setShowConfirm(null);
								if (showConfirm?.params.length == 0) {
									return;
								}
								let { data } = await inventoryChecklistDelete({
									variables: {
										checkListId: showConfirm.params,
									},
								});
								if (data?.inventoryChecklistDelete?.success == 1) {
									addToast(formatMessage({ defaultMessage: "Xóa phiếu kiểm kho thành công" }), { appearance: "success" });
								} else {
									addToast(data?.inventoryChecklistDelete?.message || formatMessage({ defaultMessage: "Xóa phiếu kiểm kho không thành công" }), { appearance: "error" });
								}
							}}
							style={{ minWidth: 110 }}
						>
							{formatMessage({ defaultMessage: "Có, Xóa" })}
						</button>
					</div>
				</Modal.Body>
			</Modal>
			<TableBasic
				columns={columns}
				data={data?.sme_inventory_checklists || []}
				loading={loading}
				error={error}
				refetch={refetch}
				headerSticky={true}
				headerStickyTop={60}
				emptyMessage={formatMessage({ defaultMessage: "Chưa có phiếu kiểm kho" })}
			/>

			<ModalUploadFileComplete
				checklistid={checklistidComplete}
				uploadFile={uploadFile}
				onHide={() => {
					setUploadFile(false);
				}}
				onShowModalFileUploadResults={(data) => setDataResults(data)}
				onUploadSuccess={(id) => {
					history.push(`/products/inventory/processing/${id}`);
				}}
			/>

			<ModalInventoryError dataError={dataError} setDataError={() => setDataError(null)} />

			<ModalFileUploadResults
				dataResults={dataResults}
				onHide={() => {
					setDataResults(null);
					history.push(`/products/inventory/processing/${checklistidComplete}`);
				}}
			/>
		</div>
	);
};

export default memo(InventoryChecklistTable);
