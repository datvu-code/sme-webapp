import React, { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import Select from "react-select";
import { useQuery, useMutation } from "@apollo/client";
import _ from "lodash";
import query_inventorySumProductChangeActual from "../../../../graphql/query_inventorySumProductChangeActual";
import mutate_inventoryCreateExportChangeActualRequest from "../../../../graphql/mutate_inventoryCreateExportChangeActualRequest";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { FieldFeedbackLabel } from "../../../../_metronic/_partials/controls/forms/FieldFeedbackLabel";
import { useIntl } from "react-intl";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { Checkbox } from "../../../../_metronic/_partials/controls";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";

const FILE_TYPE = [
	{
		label: "File xuất hàng hóa thường",
		value: "normal",
		default: 1,
	},
	{
		label: "File xuất hàng hóa có hạn sử dụng",
		value: "expired_date",
		default: 0,
	},
];

const ModalExportWarehouseHistory = ({ openModal }) => {
	const { formatMessage } = useIntl();
	const location = useLocation();
	const history = useHistory();
	const params = queryString.parse(location.search.slice(1, 100000));
	const [valueRangeTime, setValueRangeTime] = useState();
	const [timeSearch, setTimeSearch] = useState([]);
	const [isMonthly, setIsMonthly] = useState(true);
	const [isExportAll, setIsExportAll] = useState(false);
	const disabledFutureDate = (date) => {
		const unixDate = dayjs(date).unix();
		const today = dayjs()
			.startOf("day")
			.add(params?.warehouse_type != "2" ? 1 : 0, "day")
			.unix();

		return unixDate >= today;
	};
	const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
		fetchPolicy: "cache-and-network",
	});
	const { data: dataBrands } = useQuery(query_sme_brands, {
		fetchPolicy: "cache-and-network",
	});

	const { addToast } = useToasts();
	const defaultWarehouse = { id: null, name: "Tất cả" };

	const warehouses = useMemo(() => {
		if (params?.warehouse_type == 2) {
			return [{ id: null, name: "Tất cả" }, dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 2)].flat();
		}
		if (params?.warehouse_type == 4) {
			return [{ id: null, name: "Tất cả" }, dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 4)].flat();
		}
		return [{ id: null, name: "Tất cả" }, dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 1 || wh?.fulfillment_by == 3)]?.flat();
	}, [dataWarehouse, params?.warehouse_type]);

	const [inventorySumOptions, setInventorySumOptions] = useState({
		warehouse_id: { value: defaultWarehouse?.id, label: defaultWarehouse?.name },
		brand_ids: [],
		fileType: FILE_TYPE?.find((type) => !!type?.default),
	});
	const { warehouse_id, fileType, brand_ids } = inventorySumOptions;

	const optionBrands = useMemo(() => {
		if (!dataBrands?.sme_brands?.length) return [];
		return dataBrands?.sme_brands?.map((item) => ({ label: item?.name, value: item?.id }));
	}, [dataBrands]);

	const warehouseType = useMemo(() => {
		try {
			if (!params?.warehouse_type) return 1;

			return params?.warehouse_type;
		} catch (error) {
			return 1;
		}
	}, [params?.warehouse_type]);

	const variablesQuery = useMemo(() => {
		return {
			from: timeSearch?.[0] || null,
			to: timeSearch?.[1] || null,
			warehouseId: +warehouse_id?.value,
			fileType: fileType?.value,
			smeBrandIds: brand_ids?.map((item) => item?.value) || [],
		};
	}, [timeSearch, warehouse_id, fileType, brand_ids]);

	const checkSearchTypeEmpty = Object.entries(variablesQuery)
		.map((elm) => {
			if (!!elm.at(1)) {
				return elm;
			}
		})
		.filter((e) => e);
	const convert = Object.fromEntries(checkSearchTypeEmpty);

	const { data: total, loading: loadingInventorySum } = useQuery(query_inventorySumProductChangeActual, {
		variables: {
			inventorySumProductChangeActualInput: {
				...convert,
				warehouseType: +warehouseType,
				...([2, 4].includes(+params?.warehouse_type) ? { isExportAll: isMonthly ? 1 : 0 } : {}),
				...(![2, 4].includes(+params?.warehouse_type) ? { isExportAll: isExportAll ? 1 : 0 } : {}),
			},
		},
		fetchPolicy: "cache-and-network",
		skip: !timeSearch?.length,
	});

	const [inventoryCreateExport, { loading }] = useMutation(mutate_inventoryCreateExportChangeActualRequest, {
		variables: {
			inventorySumProductChangeActualInput: {
				...convert,
				warehouseType: +warehouseType,
				...([2, 4].includes(+params?.warehouse_type) ? { isExportAll: isMonthly ? 1 : 0 } : {}),
				...(![2, 4].includes(+params?.warehouse_type) ? { isExportAll: isExportAll ? 1 : 0 } : {}),
			},
		},
		onCompleted: (data) => {
			if (data?.inventoryCreateExportChangeActualRequest.success) {
				addToast(data?.inventoryCreateExportChangeActualRequest.message, {
					appearance: "success",
				});
				openModal(false);
				history.push("/products/history-export-tab-goods");
				return;
			}
			addToast(data?.inventoryCreateExportChangeActualRequest.message, {
				appearance: "error",
			});
		},
	});
	return (
		<>
			<LoadingDialog show={loading} />
			<Modal aria-labelledby="example-modal-sizes-title-lg" centered show={true} onHide={() => openModal(false)}>
				<Modal.Header style={{ justifyContent: "center", border: "none", paddingBottom: 0 }}>
					<Modal.Title>
						{formatMessage({
							defaultMessage: "Xuất file lịch sử thay đổi tồn ",
						})}
					</Modal.Title>
				</Modal.Header>
				<span style={{ fontStyle: "italic" }} className="m-4">
					*
					{formatMessage({
						defaultMessage: "Thông tin được lưu về dạng file excel",
					})}
				</span>
				<Modal.Body className="overlay overlay-block cursor-default">
					<div className="col-12">
						{[2, 4].includes(+params?.warehouse_type) && (
							<div className="row mt-3 display-flex align-items-center">
								<div className="col-4"></div>
								<div className="col-8">
									<Checkbox
										size="checkbox-md"
										inputProps={{
											"aria-label": "checkbox",
										}}
										title={
											<>
												{formatMessage({ defaultMessage: "Xuất theo báo cáo tháng" })}
												<TooltipWrapper note={formatMessage({ defaultMessage: "Hệ thống mặc định gen tồn đầu cho tất cả hàng hóa" })}>
													<i className="fas fa-info-circle fs-14 ml-2"></i>
												</TooltipWrapper>
											</>
										}
										isSelected={isMonthly}
										onChange={(e) => {
											setIsMonthly((prev) => !prev);
										}}
									/>
								</div>
							</div>
						)}
						{![2, 4].includes(+params?.warehouse_type) && (
							<div className="row mt-3 display-flex align-items-center">
								<label className="col-4 col-form-label" style={{ color: "#000000" }}>
									{formatMessage({ defaultMessage: "Loại file" })}
									<span className="text-primary"> *</span>
								</label>
								<div className="col-8">
									<Select
										placeholder={formatMessage({ defaultMessage: "Loại file" })}
										className="w-100 custom-select-file-type"
										value={inventorySumOptions.fileType}
										options={FILE_TYPE}
										onChange={(type) => {
											setInventorySumOptions({
												...inventorySumOptions,
												fileType: { label: type.label, value: type.value },
											});
										}}
									/>
								</div>
							</div>
						)}
						<div className="row mt-3 display-flex align-items-center">
							<label className="col-4 col-form-label" style={{ color: "#000000" }}>
								{formatMessage({ defaultMessage: "Kho" })}
								<span className="text-primary"> *</span>
							</label>
							<div className="col-8">
								<Select
									placeholder={formatMessage({ defaultMessage: "Chọn kho" })}
									className="w-100 custom-select-warehouse"
									value={inventorySumOptions.warehouse_id}
									options={_.map(warehouses, (_item) => ({
										value: _item?.id,
										label: _item?.name,
									}))}
									onChange={(tags) => {
										setInventorySumOptions({
											...inventorySumOptions,
											warehouse_id: { label: tags.label, value: tags.value },
										});
									}}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center">
							<label className="col-4 col-form-label" style={{ color: "#000000" }}>
								{formatMessage({ defaultMessage: "Nhãn hàng" })}
							</label>
							<div className="col-8">
								<Select
									placeholder={formatMessage({ defaultMessage: "Tất cả" })}
									className="w-100"
									value={inventorySumOptions.brand_ids}
									isMulti
									isClearable
									options={optionBrands || []}
									onChange={(brands) => {
										if (brands?.length) {
											setInventorySumOptions({
												...inventorySumOptions,
												brand_ids: brands,
											});
										} else {
											setInventorySumOptions({
												...inventorySumOptions,
												brand_ids: [],
											});
										}
									}}
								/>
							</div>
						</div>
						<div className="row">
							<div className="col-4"></div>
							<div className="col-8">
								<FieldFeedbackLabel
									touched={inventorySumOptions.warehouse_id ? false : true}
									label={formatMessage({ defaultMessage: "Vui lòng chọn kho" })}
									error={formatMessage({ defaultMessage: "Vui lòng chọn kho" })}
								/>
							</div>
						</div>
						<div className="row mt-3 display-flex align-items-center">
							<label className="col-4 col-form-label" style={{ color: "#000000" }}>
								{formatMessage({ defaultMessage: "Thời gian" })}:<span className="text-primary"> *</span>
							</label>
							<div className="col-8">
								<DateRangePicker
									style={{ float: "right", width: "100%" }}
									character={" - "}
									format={"dd/MM/yyyy"}
									disabledDate={(date) => disabledFutureDate(date)}
									placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
									placement={"left"}
									value={valueRangeTime}
									onChange={(values) => {
										setValueRangeTime(values);
										setTimeSearch([]);
										if (!!values) {
											let times = [
												dayjs(values[0])
													.startOf("day")
													.unix(),
												dayjs(values[1])
													.endOf("day")
													.unix(),
											];
											setTimeSearch([...times]);

											let rangeTimeConvert = times.map((_range) => new Date(_range * 1000));
											setValueRangeTime(rangeTimeConvert);
										}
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
										last7Days: formatMessage({
											defaultMessage: "7 ngày qua",
										}),
									}}
								/>
							</div>
						</div>
						{![2, 4].includes(+params?.warehouse_type) && (
							<div className="row mt-3 display-flex align-items-center">
								<div className="col-4"></div>
								<div className="col-8">
									<Checkbox
										size="checkbox-md"
										inputProps={{
											"aria-label": "checkbox",
										}}
										title={<>{formatMessage({ defaultMessage: "Xuất cả hàng hóa không thay đổi tồn" })}</>}
										isSelected={isExportAll}
										onChange={(e) => {
											setIsExportAll((prev) => !prev);
										}}
									/>
								</div>
							</div>
						)}
						{![2, 4].includes(!params?.warehouse_type) && (
							<div className="mt-4">
								<span style={{ fontStyle: "italic" }}>
									*
									{formatMessage({
										defaultMessage: "File xuất sẽ chỉ có tối đa 10,000 bản ghi",
									})}
								</span>
							</div>
						)}
						{timeSearch?.length ? (
							<div className="row mt-3 display-flex align-items-center">
								<label className="col-12 col-form-label" style={{ color: "#000000" }}>
									{formatMessage({ defaultMessage: "Tổng hàng hóa đã chọn:" })}
									<span className="ml-3">
										<strong>{loadingInventorySum ? <span className="ml-3 mr-6 spinner spinner-primary"></span> : +total?.inventorySumProductChangeActual?.data || 0} </strong>{" "}
										{formatMessage({ defaultMessage: "hàng hoá" })}
									</span>
								</label>
							</div>
						) : null}
					</div>
				</Modal.Body>
				<Modal.Footer className="form" style={{ borderTop: "none", justifyContent: "center", paddingTop: 0 }}>
					<div className="form-group">
						<button type="button" className="btn btn-secondary mr-3" style={{ width: 100 }} onClick={() => openModal(false)}>
							{formatMessage({ defaultMessage: "Đóng" })}
						</button>
						<button
							type="submit"
							className="btn btn-primary btn-elevate"
							style={{ width: 100 }}
							onClick={() => inventoryCreateExport()}
							disabled={loading || !+total?.inventorySumProductChangeActual?.data || total?.inventorySumProductChangeActual?.data > 10000}
						>
							{formatMessage({ defaultMessage: "Xác nhận" })}
						</button>
					</div>
				</Modal.Footer>
			</Modal>
		</>
	);
};

export default ModalExportWarehouseHistory;
