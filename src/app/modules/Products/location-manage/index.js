import React, { memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import _ from "lodash";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from "react-helmet-async";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import { useMutation, useQuery } from "@apollo/client";
import ModalAddArea from "./dialogs/area/ModalAddArea";
import ModalDetailArea from "./dialogs/area/ModalDetailArea";
import AreaManagementTable from "./components/area/AreaManagementTable";
import query_locationManagerList from "../../../../graphql/query_locationManagerList";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import LocationManagementFilter from "./components/LocationManagementFilter";
import LoadingDialog from "../product-edit/LoadingDialog";
import mutate_locationManagerUpdate from "../../../../graphql/mutate_locationManagerUpdate";
import ModalConfirm from "./dialogs/ModalConfirm";
import { useToasts } from "react-toast-notifications";
import RackManagementTable from "./components/rack/RackManagementTable";
import ModalAddRack from "./dialogs/rack/ModalAddRack";
import ModalDetailRack from "./dialogs/rack/ModalDetailRack";
import FloorManagementTable from "./components/floor/FloorManagementTable";
import ModalAddFloor from "./dialogs/floor/ModalAddFloor";
import ModalDetailFloor from "./dialogs/floor/ModalDetailFloor";
import SlotManagementTable from "./components/slot/SlotManagementTable";
import ModalAddSlot from "./dialogs/slot/ModalAddSlot";
import ModalDetailSlot from "./dialogs/slot/ModalDetailSlot";
import ModalUploadFileRack from "./dialogs/rack/ModalUploadFileRack";
import ModalResultUploadRack from "./dialogs/rack/ModalResultUploadRack";
import ModalUploadFileSlot from "./dialogs/slot/ModalUploadFileSlot";
import ModalResultUploadSlot from "./dialogs/slot/ModalResultUploadSlot";
import SizeManagementTable from "./components/size/SizeManagementTable";
import AisleManagementTable from "./components/aisle/AisleManagementTable";
import ModalDetailAisle from "./dialogs/aisle/ModalDetailAisle";
import ModalAddAisle from "./dialogs/aisle/ModalAddAisle";
import ModalUploadFileAisle from "./dialogs/aisle/ModalUploadFileAisle";
import ModalResultUploadAisle from "./dialogs/aisle/ModalResultUploadAisle";

export default memo(() => {
	const location = useLocation();
	const history = useHistory();
	const { formatMessage } = useIntl();
	const {addToast} = useToasts();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { setBreadcrumbs } = useSubheader();
	const [showAdd, setShowAdd] = useState('')
	const [showAddFile, setShowAddFile] = useState('')
	const [showResult, setShowResult] = useState(null)
	const [showDetail, setShowDetail] = useState(null);
	const [showModalConfirm, setShowModalConfirm] = useState(null);

	useLayoutEffect(() => {
		setBreadcrumbs([
			{
				title: formatMessage({ defaultMessage: "Quản lý vị trí" }),
			},
		]);
	}, []);

	const { data: dataWarehouse, loading: loadingDataWarehouse } = useQuery(query_smeWarehouse, {
		variables: {
			where: {
				fulfillment_by: {
					_eq: 1,
				},
				status: {
					_eq: 10
				}
			},
		},
		fetchPolicy: "cache-and-network",
	});

	const searchs = useMemo(() => {
		if (!params?.q) return [];
		return params?.q?.split(',')?.map(item => item?.trim());
	}, [params?.q]);

	const pageNumber = useMemo(() => {
		if (!params?.page) return 1;
		return +params?.page;
	}, [params?.page]);

	const pageSize = useMemo(() => {
		if (!params?.limit) return 25;
		return +params?.limit;
	}, [params?.limit]);

	const type = useMemo(() => {
		if (!params?.sub_tab) return "slot";
		return params?.sub_tab;
	}, [params?.sub_tab]);

	const areaId_in = useMemo(() => {
		if (!params?.area) return [];
		return params?.area?.split(',')?.map(itemId => + itemId);
	}, [params?.area]);

	const levelId_in = useMemo(() => {
		if (!params?.floor) return [];
		return params?.floor?.split(',')?.map(itemId => + itemId);
	}, [params?.floor]);

	const rackId_in = useMemo(() => {
		if (!params?.rack) return [];
		return params?.rack?.split(',')?.map(itemId => + itemId);
	}, [params?.rack]);

	const priority = useMemo(() => {
		if (!params?.priority) return null;
		return +params?.priority;
	}, [params?.priority]);

	const isActive = useMemo(() => {
		if (!params?.isActive) return null;
		if (params?.isActive == 1) return false;
		if (params?.isActive == 2) return true;
	}, [params?.isActive]);

	const searchFields = useMemo(() => {
		return ["name", "code"];
	}, []);

	const warehouseId = useMemo(() => {
		if (!params?.warehouse) return dataWarehouse?.smeWarehouse?.data?.[0]?.id;
		return +params?.warehouse;
	}, [params?.warehouse, dataWarehouse]);

	const currentWh = useMemo(() => {
		return dataWarehouse?.smeWarehouse?.data?.find(wh => wh?.id == warehouseId)
	}, [dataWarehouse, warehouseId])

	const usage_capacity = useMemo(() => {
		if (params?.usage_capacity == 1) {
			return {
				usageCapacityRatio_lt: 100
			}
		}
		if (params?.usage_capacity == 2) {
			return {
				usageCapacityRatio_gte: 100
			}
		}
		return {}
	}, [params?.usage_capacity])

	const { data, loading, error, refetch } = useQuery(query_locationManagerList, {
		variables: {
			pageNumber,
			pageSize,
			searchs,
			searchFields,
			warehouseId,
			type,
			isActive,
			areaId_in,
			levelId_in,
			rackId_in,
			priority,
			...usage_capacity
		},
		fetchPolicy: "cache-and-network",
	});

	const [locationManagerUpdate, { loading: loadingLocationManagerUpdate }] = useMutation(mutate_locationManagerUpdate, {
		awaitRefetchQueries: true,
		refetchQueries: ["locationManagerList"],
	});

	const text = useMemo(() => {
		switch (showModalConfirm?.data?.type) {
			case 'area': 
				return 'khu vực'
			case 'rack': 
				return 'kệ'
			case 'floor': 
				return 'tầng'
			case 'aisle': 
				return 'luống đi'
			default: 
				return 'vị trí lưu kho'
		}
	}, [showModalConfirm])

	const handleUpdate = async () => {
		let { data: dataUpdate } = await locationManagerUpdate({
			variables: {
				updated: {
					id: showModalConfirm?.data?.id,
					code: showModalConfirm?.data?.type == 'floor' ? `${showModalConfirm?.data?.code}` : showModalConfirm?.data?.code?.toUpperCase(),
					name: showModalConfirm?.data?.name,
					priority: +showModalConfirm?.data?.priority || 0,
					areaId: +showModalConfirm?.data?.areaId || null,
					...(showModalConfirm?.data?.type == 'rack' ? {aisleId: showModalConfirm?.data?.aisleId} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {rackId: showModalConfirm?.data?.rackId} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {levelId: showModalConfirm?.data?.levelId} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {length: showModalConfirm?.data?.length} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {width: showModalConfirm?.data?.width} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {height: showModalConfirm?.data?.height} : {}),
					...(showModalConfirm?.data?.type == 'slot' ? {maxCapacity: showModalConfirm?.data?.maxCapacity} : {}),
				},
			},
		});
		if (dataUpdate?.locationManagerUpdate?.success) {
			addToast(formatMessage({ defaultMessage: "Cập nhật {text} thành công." }, {text: text}), { appearance: "success" });
		} else {
			addToast(dataUpdate?.locationManagerUpdate?.message || formatMessage({ defaultMessage: "Cập nhật {text} thất bại." }, {text: text}), { appearance: "error" });
		}
		setShowModalConfirm(null)
	}
	return (
		<>
			<LoadingDialog show={loading || loadingDataWarehouse || loadingLocationManagerUpdate} />
			{showAddFile == 'rack' && <ModalUploadFileRack
				currentWh={currentWh}
				onHide={() => setShowAddFile('')}
				onShowModalFileUploadResults={(result) => {
					setShowResult({
						type: 'rack',
						dataResult: result
					})
					setShowAddFile('')
				}}
			/>}
			{showAddFile == 'aisle' && <ModalUploadFileAisle
				currentWh={currentWh}
				onHide={() => setShowAddFile('')}
				onShowModalFileUploadResults={(result) => {
					setShowResult({
						type: 'aisle',
						dataResult: result
					})
					setShowAddFile('')
				}}
			/>}
			{showAddFile == 'slot' && <ModalUploadFileSlot
				currentWh={currentWh}
				onHide={() => setShowAddFile('')}
				onShowModalFileUploadResults={(result) => {
					setShowResult({
						type: 'slot',
						dataResult: result
					})
					setShowAddFile('')
				}}
			/>}
			{showAdd == 'area' && (
				<ModalAddArea
					show={showAdd == 'area'}
					onHide={() => setShowAdd('')}
					warehouseId={warehouseId}
				/>
			)}
			{showAdd == 'rack' && (
				<ModalAddRack
					show={showAdd == 'rack'}
					onHide={() => setShowAdd('')}
					warehouseId={warehouseId}
				/>
			)}
			{showAdd == 'aisle' && (
				<ModalAddAisle
					show={showAdd == 'aisle'}
					onHide={() => setShowAdd('')}
					warehouseId={warehouseId}
				/>
			)}
			{showAdd == 'floor' && (
				<ModalAddFloor
					show={showAdd == 'floor'}
					onHide={() => setShowAdd('')}
					warehouseId={warehouseId}
				/>
			)}
			{showAdd == 'slot' && (
				<ModalAddSlot
					show={showAdd == 'slot'}
					onHide={() => setShowAdd('')}
					warehouseId={warehouseId}
				/>
			)}
			{showDetail?.type == 'area' && (
				<ModalDetailArea
					show={showDetail?.type == 'area'}
					dataDetail={showDetail?.dataDetail}
					onHide={() => setShowDetail(null)}
					warehouseId={warehouseId}
					setShowModalConfirm={setShowModalConfirm}
				/>
			)}

			{showDetail?.type == 'rack' && (
				<ModalDetailRack
					show={showDetail?.type == 'rack'}
					dataDetail={showDetail?.dataDetail}
					onHide={() => setShowDetail(null)}
					warehouseId={warehouseId}
					setShowModalConfirm={setShowModalConfirm}
				/>
			)}
			{showDetail?.type == 'floor' && (
				<ModalDetailFloor
					show={showDetail?.type == 'floor'}
					dataDetail={showDetail?.dataDetail}
					onHide={() => setShowDetail(null)}
					warehouseId={warehouseId}
					setShowModalConfirm={setShowModalConfirm}
				/>
			)}
			{showDetail?.type == 'aisle' && (
				<ModalDetailAisle
					show={showDetail?.type == 'aisle'}
					dataDetail={showDetail?.dataDetail}
					onHide={() => setShowDetail(null)}
					warehouseId={warehouseId}
					setShowModalConfirm={setShowModalConfirm}
				/>
			)}
			{showDetail?.type == 'slot' && (
				<ModalDetailSlot
					show={showDetail?.type == 'slot'}
					dataDetail={showDetail?.dataDetail}
					onHide={() => setShowDetail(null)}
					warehouseId={warehouseId}
					setShowModalConfirm={setShowModalConfirm}
				/>
			)}
			{showResult?.type == 'rack' && <ModalResultUploadRack 
				dataResults={showResult?.dataResult}
				onHide={() => setShowResult(null)}
			/>}
			{showResult?.type == 'aisle' && <ModalResultUploadAisle 
				dataResults={showResult?.dataResult}
				onHide={() => setShowResult(null)}
			/>}
			{showResult?.type == 'slot' && <ModalResultUploadSlot 
				dataResults={showResult?.dataResult}
				onHide={() => setShowResult(null)}
			/>}
			{showModalConfirm?.show && <ModalConfirm show={showModalConfirm?.show} onHide={() => setShowModalConfirm(null)} text={text} 
				onConfirm={handleUpdate}
			/>}
			<Helmet titleTemplate={formatMessage({ defaultMessage: "Quản lý vị trí " }) + "- UpS"} defaultTitle={formatMessage({ defaultMessage: "Quản lý vị trí " }) + "- UpS"}>
				<meta name="description" content={formatMessage({ defaultMessage: "Quản lý vị trí" }) + "- UpS"} />
			</Helmet>
			<Card>
				<CardBody>
					<LocationManagementFilter dataWarehouse={dataWarehouse} setShowAdd={setShowAdd} setShowAddFile={setShowAddFile} />
					{params?.sub_tab == "area" && (
						<AreaManagementTable
							setShowDetail={setShowDetail}
							data={data}
							loading={loading}
							error={error}
							refetch={refetch}
							locationManagerUpdate={locationManagerUpdate}
						/>
					)}
					{params?.sub_tab == "rack" && (
						<RackManagementTable
							setShowDetail={setShowDetail}
							data={data}
							loading={loading}
							refetch={refetch}
							error={error}
							locationManagerUpdate={locationManagerUpdate}
						/>
					)}
					{params?.sub_tab == "aisle" && (
						<AisleManagementTable
							setShowDetail={setShowDetail}
							data={data}
							loading={loading}
							refetch={refetch}
							error={error}
							locationManagerUpdate={locationManagerUpdate}
						/>
					)}
					{params?.sub_tab == "level" && (
						<FloorManagementTable
							setShowDetail={setShowDetail}
							data={data}
							loading={loading}
							refetch={refetch}
							error={error}
							locationManagerUpdate={locationManagerUpdate}
						/>
					)}
					{(params?.sub_tab == "slot" || !params?.sub_tab)&& (
						<SlotManagementTable
							setShowDetail={setShowDetail}
							data={data}
							loading={loading}
							refetch={refetch}
							error={error}
							locationManagerUpdate={locationManagerUpdate}
						/>
					)}
					{params?.sub_tab == "size" && (
						<SizeManagementTable
							warehouseId={warehouseId}
						/>
					)}
				</CardBody>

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
			</Card>
		</>
	);
});
