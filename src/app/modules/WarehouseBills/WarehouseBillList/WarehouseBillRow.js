import React, { memo, useMemo, useState } from "react";
import dayjs from "dayjs";
import _ from "lodash";
import { MAX_NUM, PROTOCOL_IN, PROTOCOL_OUT } from "../WarehouseBillsUIHelper";
import { useHistory, useLocation } from "react-router-dom";
import { formatNumberToCurrency } from "../../../../utils";
import { useIntl } from "react-intl";
import StoreView from "../../../../components/StoreView";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import mutate_warehouseUserDeleteBill from "../../../../graphql/mutate_warehouseUserDeleteBill";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import queryString from "querystring";
import ModalConfirm from "../components/ModalConfirm";
import mutate_warehouseUserCancelWaitingBillInbound from "../../../../graphql/mutate_warehouseUserCancelWaitingBillInbound";
import { Checkbox, DropdownWrapper } from "../../../../ui/common";

const WarehouseBillRow = ({ key, wareHouseBill, onDelete, onPrint, onConfirm, stores, channels, onCancel, relateBill, onComplete, isSelected, ids, setIds, dataWarehouse }) => {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { addToast } = useToasts();
	const [modalConfirm, setModalConfirm] = useState(false);
	const [mutate, { loading: loadingDelete }] = useMutation(mutate_warehouseUserDeleteBill, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills"],
	});
	const [mutateCancelBill, { loading: loadingCancelBill }] = useMutation(mutate_warehouseUserCancelWaitingBillInbound, {
		awaitRefetchQueries: true,
		refetchQueries: ["warehouse_bills", "warehouse_bills_aggregate"],
	});

	const creator = useMemo(() => {
		switch (wareHouseBill?.status) {
			case "new":
				return wareHouseBill?.created_by_name;
			case "complete":
				return wareHouseBill?.completed_by_name;
			case "waiting":
				return wareHouseBill?.approved_by_name;
			default:
				return wareHouseBill?.canceled_by_name;
		}
	}, [wareHouseBill?.status]);

	const currentWarehouse = useMemo(() => {
		if (!dataWarehouse?.smeWarehouse?.data?.length) return null;
		return dataWarehouse?.smeWarehouse?.data?.find(wh => wh?.id == wareHouseBill?.warehouse?.id)
	}, [dataWarehouse, wareHouseBill])

	const renderAction = useMemo(() => {
		// 4 là kho Smart
		const isEditable = currentWarehouse?.fulfillment_by != 4;
		const options = [];

		if (wareHouseBill?.status == "new") {
			if (wareHouseBill?.type == "out" && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Duyệt phiếu" }),
					onClick: async () => {
						if (!wareHouseBill?.order_id) {
							onConfirm(wareHouseBill?.id);
						}
					},
					authKeys: ["warehouse_bill_out_action"],
					props: { disabled: !!wareHouseBill?.order_id }
				});
			}
			if (wareHouseBill?.type == "in" && !wareHouseBill?.sme_purchase_order_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Duyệt phiếu" }),
					onClick: async () => {
						if (!wareHouseBill?.order_id) {
							onConfirm(wareHouseBill?.id);
						}
					},
					authKeys: ["warehouse_bill_in_approve"],
					props: { disabled: !!wareHouseBill?.order_id }
				});
			}
			options.push({
				label: formatMessage({ defaultMessage: "Chi tiết" }),
				onClick: async () => {
					history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}`);
				},
				authKeys: ["warehouse_bill_view"]
			});
			if (wareHouseBill?.type == "out" && !wareHouseBill?.sme_warehouse_transfer_id) {
				options.push({
					label: formatMessage({ defaultMessage: "Hủy phiếu" }),
					onClick: async () => {
						if (!wareHouseBill?.order_id) {
							onCancel(+wareHouseBill?.id);
						}
					},
					authKeys: ["warehouse_bill_out_action"],
					props: { disabled: !!wareHouseBill?.order_id }
				});
			}
			if (wareHouseBill?.type == "in" && !wareHouseBill?.sme_purchase_order_id && !wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Xóa" }),
					onClick: async () => {
						onDelete(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_in_action"]
				});
			}
			if (wareHouseBill?.type == "in" && !wareHouseBill?.sme_purchase_order_id && !wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Sao chép" }),
					onClick: async () => {
						history.push(
							`/products/warehouse-bill/create?${queryString.stringify({
								type: wareHouseBill?.type,
								billId: wareHouseBill?.id,
							})}`
						);
					},
					authKeys: ["warehouse_bill_in_create"]
				});
			}
		}

		if (wareHouseBill?.status == "waiting") {
			options.push({
				label: formatMessage({ defaultMessage: "Chi tiết" }),
				onClick: async () => {
					history.push(`/products/warehouse-bill/in/${wareHouseBill?.id}?status=notyet`);
				},
				authKeys: ["warehouse_bill_view"]
			});
			if (wareHouseBill?.type == "out" && !wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "In" }),
					onClick: async () => {
						onPrint(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_out_action"]
				});
			}
			if (wareHouseBill?.type == "in" && !wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "In" }),
					onClick: async () => {
						onPrint(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_in_action"]
				});
			}
		}

		if (wareHouseBill?.status == "complete") {
			options.push({
				label: formatMessage({ defaultMessage: "Chi tiết" }),
				onClick: async () => {
					history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}`);
				},
				authKeys: ["warehouse_bill_view"]
			});
			if (wareHouseBill?.type == "out" && !wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "In" }),
					onClick: async () => {
						onPrint(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_out_action"]
				});
			}
			if (wareHouseBill?.type == "in" && !wareHouseBill?.sme_purchase_order_id && isEditable && !wareHouseBill?.sme_warehouse_transfer_id) {
				options.push({
					label: formatMessage({ defaultMessage: "In" }),
					onClick: async () => {
						onPrint(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_in_action"]
				});
			}
			if (wareHouseBill?.type == "in" && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Hoàn thành" }),
					onClick: async () => {
						onComplete(wareHouseBill?.id);
					},
					authKeys: ["warehouse_bill_in_action"]
				});
			}
		}

		if (wareHouseBill?.status == "end") {
			options.push({
				label: formatMessage({ defaultMessage: "Chi tiết" }),
				onClick: async () => {
					history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}`);
				},
				authKeys: ["warehouse_bill_view"]
			});
		}

		if (wareHouseBill?.status == "cancel") {
			options.push({
				label: formatMessage({ defaultMessage: "Chi tiết" }),
				onClick: async () => {
					history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}`);
				},
				authKeys: ["warehouse_bill_view"]
			});
			if (!wareHouseBill?.sme_warehouse_transfer_id && isEditable) {
				options.push({
					label: formatMessage({ defaultMessage: "Xoá" }),
					onClick: async () => {
						let { data } = await mutate({
							variables: { id: +wareHouseBill?.id },
						});

						if (data?.warehouseUserDeleteBill?.success) {
							addToast(formatMessage({ defaultMessage: `Xóa phiếu xuất kho thành công` }), { appearance: "success" });
						} else {
							addToast(data?.warehouseUserDeleteBill?.message || formatMessage({ defaultMessage: `Xóa phiếu xuất kho thất bại` }), { appearance: "error" });
						}
					},
					authKeys: ["warehouse_bill_out_action"]
				});
			}
		}

		return (
			<DropdownWrapper
				toggle={formatMessage({ defaultMessage: "Chọn" })}
				variant="outline"
				drop="down"
				options={options}
			/>
		);
	}, [wareHouseBill, currentWarehouse, formatMessage, history, onConfirm, onCancel, onDelete, onPrint, onComplete, mutate, addToast]);

	const protocolBill = useMemo(() => {
		if (!wareHouseBill) return "--";
		const parseProtocol = _.find(wareHouseBill?.type === "out" ? PROTOCOL_OUT : PROTOCOL_IN, (_bill) => _bill?.value == wareHouseBill?.protocol);

		return parseProtocol?.label || "--";
	}, [PROTOCOL_IN, PROTOCOL_OUT, wareHouseBill]);

	const [_store, _channel] = useMemo(() => {
		let _s = stores?.find?.((__) => __.id == wareHouseBill?.store_id);
		let _c = channels?.find((__) => __.code == _s?.connector_channel_code);
		return [_s, _c];
	}, [wareHouseBill?.store_id, stores, channels]);
	const colorText = useMemo(() => {
		if (wareHouseBill?.total_quantity == wareHouseBill?.total_quantity_plan) {
			return "#000";
		} else if (wareHouseBill?.total_quantity > wareHouseBill?.total_quantity_plan) {
			return "#0ADC70";
		} else {
			return "#ff2a2d";
		}
	}, [wareHouseBill]);

	const billFound = useMemo(() => {
		if (!relateBill?.length) return {};
		return relateBill?.find((item) => item?.id == wareHouseBill?.related_warehouse_bill_id);
	}, [relateBill, wareHouseBill]);

	return (
		<>
			<LoadingDialog show={loadingDelete || loadingCancelBill} />
			{!!modalConfirm && (
				<ModalConfirm
					show={modalConfirm}
					onHide={() => {
						setModalConfirm(false);
					}}
					title={formatMessage({ defaultMessage: "Phiếu nhập sẽ chuyển về trạng thái Chờ duyệt, bạn không thể thao tác nhập kho được nữa. Bạn có đồng ý hoãn nhập?" })}
					onConfirm={async () => {
						let { data } = await mutateCancelBill({
							variables: {
								id: Number(wareHouseBill?.id),
							},
						});
						if (data?.warehouseUserCancelWaitingBillInbound?.success) {
							addToast(formatMessage({ defaultMessage: "Hoãn phiếu nhập thành công" }), { appearance: "success" });
						} else {
							addToast(data?.warehouseUserCancelWaitingBillInbound?.message || formatMessage({ defaultMessage: "Hoãn phiếu nhập thất bại" }), { appearance: "error" });
						}
						setModalConfirm(false);
					}}
				/>
			)}
			<tr key={key} style={{ borderBottom: "1px solid #D9D9D9" }}>
				<td style={{ verticalAlign: "top" }}>
					<div className="d-flex">
						{wareHouseBill?.type === "in" && wareHouseBill?.status === "complete" && params?.status !== "DIF_AFTER_IMPORT" && (
							<Checkbox
								size="checkbox-md"
								isSelected={isSelected}
								onChange={(e) => {
									if (isSelected) {
										setIds((prev) => prev.filter((_id) => _id?.id != wareHouseBill?.id));
									} else {
										if (ids?.length < MAX_NUM) {
											setIds((prev) => prev.concat([wareHouseBill]));
										} else {
											addToast(formatMessage({ defaultMessage: "Chỉ chọn tối đa {count} phần tử" }, { count: MAX_NUM }), { appearance: "error" });
										}
									}
								}}
							/>
						)}
						<div className="d-flex flex-column">
							<span
								className="my-0"
								style={{ cursor: "pointer" }}
								onClick={() => {
									history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}`);
								}}
							>
								{wareHouseBill?.code || "--"}
							</span>
							{(wareHouseBill?.type === "in" ? wareHouseBill?.protocol == 0 : wareHouseBill?.protocol == 0) && (
								<>
									<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Mã đơn hàng" })}:</span>
									<span className="my-0">{wareHouseBill?.order_code || "--"}</span>
									<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Mã vận đơn" })}:</span>
									<span className="my-0">{wareHouseBill?.shipping_code || "--"}</span>
								</>
							)}
							{wareHouseBill?.type === "in" && wareHouseBill?.related_warehouse_bill_id && (
								<>
									<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Phiếu liên quan" })}:</span>
									<span
										className="my-0"
										style={{ cursor: "pointer" }}
										onClick={() => {
											history.push(`/products/warehouse-bill/${billFound?.type}/${billFound?.id}`);
										}}
									>
										{billFound?.code || "--"}
									</span>
								</>
							)}
						</div>
					</div>
				</td>
				{wareHouseBill?.type != "in" && (
					<td style={{ verticalAlign: "top" }}>
						<div className="d-flex flex-column">
							<div className="d-flex align-items-center">
								<span>{formatMessage({ defaultMessage: "Số lượng hàng hóa" })}:</span>
								<span className="my-0 ml-2">
									<strong>{formatNumberToCurrency(wareHouseBill?.bill_items_count || 0)}</strong>
								</span>
							</div>
							<div className="d-flex align-items-center mt-2">
								<span>{formatMessage({ defaultMessage: "Số lượng xuất kho" })}:</span>
								<span className="my-0 ml-2">
									<strong>{formatNumberToCurrency(_.sumBy(wareHouseBill?.bill_items, (_bill) => _bill?.quantity) || 0)}</strong>
								</span>
							</div>
						</div>
					</td>
				)}
				{wareHouseBill?.type == "in" && (
					<td style={{ verticalAlign: "top" }}>
						<div className="d-flex flex-column">
							<div className="d-flex align-items-center">
								<span>{formatMessage({ defaultMessage: "Hàng hóa" })}:</span>
								<span className="my-0 ml-2">
									<strong>{formatNumberToCurrency(_.uniqBy(wareHouseBill?.bill_items, "variant_id").length || 0)}</strong>
								</span>
							</div>
							<div className="d-flex align-items-center mt-2">
								<span>{formatMessage({ defaultMessage: "Nhập kho" })}:</span>
								{["complete", "end"].includes(wareHouseBill?.status) ? (
									<span className="my-0 ml-2">
										<span style={{ color: colorText }}>
											<strong>{formatNumberToCurrency(wareHouseBill?.total_quantity || 0)}</strong>
										</span>
										/
									</span>
								) : (
									<></>
								)}
								<span className="my-0 ml-2">
									<strong>{formatNumberToCurrency(wareHouseBill?.total_quantity_plan) || 0}</strong>
								</span>
							</div>
						</div>
					</td>
				)}
				<td style={{ verticalAlign: "top" }}>
					<p style={{ color: "#888484" }}>Kho:</p>
					<span>{currentWarehouse?.name || "--"}</span>
					<p style={{ color: "#888484" }}>Gian hàng:</p>
					<StoreView store={_store} channel={_channel} />
				</td>
				<td style={{ verticalAlign: "top" }}>{wareHouseBill?.sme_brand?.name || "--"}</td>
				<td style={{ verticalAlign: "top" }}>
					<span>{protocolBill}</span>
				</td>
				<td style={{ verticalAlign: "top" }}>
					<div className="d-flex flex-column">
						<span className="text-secondary-custom">{formatMessage({ defaultMessage: "Thời gian tạo" })}:</span>
						<span className="my-0">{dayjs(wareHouseBill?.created_at).format("DD/MM/YYYY HH:mm")}</span>
						<>
							{wareHouseBill?.type == "out" && wareHouseBill?.status == "complete" && (
								<>
									<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian xuất kho" })}:</span>
									<span className="my-0">{dayjs(wareHouseBill?.processed_at).format("DD/MM/YYYY HH:mm")}</span>
								</>
							)}
						</>
						{wareHouseBill?.type == "in" || wareHouseBill?.status == "new" ? (
							<>
								<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian cập nhật" })}:</span>
								<span className="my-0">{dayjs(wareHouseBill?.updated_at).format("DD/MM/YYYY HH:mm")}</span>
							</>
						) : (
							<>
								<span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian in phiếu" })}:</span>
								<span className="my-0">{wareHouseBill?.printed_date ? dayjs.unix(wareHouseBill?.printed_date).format("DD/MM/YYYY HH:mm") : "--"}</span>
							</>
						)}
					</div>
				</td>
				<td style={{ verticalAlign: "top" }}>{creator || "--"}</td>
				<td style={{ verticalAlign: "top" }}>{renderAction}</td>
			</tr>
		</>
	);
};

export default memo(WarehouseBillRow);
