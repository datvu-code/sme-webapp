import React from "react";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import { useIntl } from "react-intl";
import { formatNumberToCurrency } from "../../../../utils";
import { preallocateStatus, typesAction } from "./constants";
import { useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import { useQuery } from "@apollo/client";
import query_prvGetProviderByConnectedId from "../../../../graphql/query_prvGetProviderByConnectedId";
import Button from "@/ui/common/Button"
import { Tooltip } from "@/ui/common/Tooltip";
import { SwitchStandalone } from "@/ui/common/Switch";

const RowTable = ({ setDialogWh, mutateUpdateWarehouse, setDialogConfirm, warehouse, mutateEnableWarehouse, columnWidths }) => {
	const { formatMessage } = useIntl();
	const user = useSelector((state) => state.auth.user);
	const { addToast } = useToasts();
	const { data: dataFulfillment } = useQuery(query_prvGetProviderByConnectedId, {
		variables: {
			connected_id: warehouse?.fulfillment_provider_connected_id,
		},
		skip: !warehouse?.fulfillment_provider_connected_id,
		fetchPolicy: "cache-and-network",
	});
	const w = columnWidths || { name: 144, linked: 120, products: 96, prefix: 144, address: 144, config: 240, status: 180, actions: 120 };
	const toPx = (v) => (typeof v === "number" ? `${v}px` : v);
	const cellStyle = (width) => ({ width: toPx(width), minWidth: toPx(width), maxWidth: toPx(width), boxSizing: "border-box" });

	return (
		<tr key={warehouse?.id}>
			<td style={cellStyle(w.name)}>
				<div style={{ display: "flex", flexDirection: "column" }}>
					{warehouse?.name}
					<div className="d-flex align-items-center">
						<span style={{ color: "gray" }}>{formatMessage({ defaultMessage: "Mã kho" })}: </span>
						<span>{warehouse?.code}</span>
					</div>
				</div>
			</td>
			<td className="text-center" style={cellStyle(w.linked)}>{dataFulfillment?.prvGetProviderByConnectedId?.name || "N/A"}</td>
			<td className="text-center" style={cellStyle(w.products)}>{formatNumberToCurrency(warehouse?.total_variants)}</td>
			<td style={cellStyle(w.prefix)}>
				<div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
					{(!warehouse?.fulfillment_provider_connected_id || warehouse?.fulfillment_by == 3) && (
						<>
							<span className="mb-2">Phiếu nhập: {warehouse?.inbound_prefix || "--"}</span>
							<span>Phiếu xuất: {warehouse?.outbound_prefix || "--"}</span>
						</>
					)}
				</div>
			</td>
			<td style={cellStyle(w.address)}>{warehouse?.address || "--"}</td>
			<td style={cellStyle(w.config)}>
				<div className="mb-2" style={{ display: "grid", gridTemplateColumns: "40% auto", gap: "5px 5px", justifyContent: "center" }}>
					<div className="d-flex align-items-center justify-content-end">
						<span className="text-right">{formatMessage({ defaultMessage: "Kho mặc định" })}</span>
						<Tooltip
							content={formatMessage({ defaultMessage: "Khi phát sinh đơn hàng, hệ thống sẽ thực hiện trừ tồn ở kho mặc định." })}
							placement="top"
						>
							<i className="fas fa-info-circle fs-14 ml-2" />
						</Tooltip>
					</div>
						<SwitchStandalone
							checked={!!warehouse?.is_default}
							disabled={
								!!warehouse?.is_default ||
								(user?.is_subuser &&
								!["warehouse_action"]?.some((key) =>
									user?.permissions?.includes(key)
								)) ||
								warehouse?.status == 0
							}
							size="small"
							onChange={() => {
								setDialogConfirm({
								isOpen: true,
								idWh: warehouse?.id,
								title: formatMessage({
									defaultMessage:
									"Chú ý: Bạn chỉ có thể chọn một kho mặc định tại một thời điểm. Khi bạn chọn một kho mới, kho mặc định trước đó sẽ tự động bị tắt.",
								}),
								typeAction: typesAction["SET_DEFAULT_WAREHOUSE"],
								});
							}}
						/>
				</div>
				{(!warehouse?.fulfillment_provider_connected_id || warehouse?.fulfillment_by == 3) && (
					<div style={{ display: "grid", gridTemplateColumns: "40% auto", gap: "5px 5px", justifyContent: "center" }}>
						<div className="d-flex align-items-center justify-content-end">
							<span className="text-right">{formatMessage({ defaultMessage: "Tồn âm" })}</span>
							<TooltipWrapper note={formatMessage({ defaultMessage: "Khi hàng hoá tạm thời không còn trong kho, đơn hàng vẫn sẽ được tiếp tục xử lý." })}>
								<i className="fas fa-info-circle fs-14 ml-2"></i>
							</TooltipWrapper>
						</div>
							<SwitchStandalone
								checked={!!warehouse?.allow_preallocate}
								disabled={
									user?.is_subuser &&
									!["warehouse_action"]?.some((key) =>
									user?.permissions?.includes(key)
									)
								}
								size="small"
								onChange={async () => {
									if (!!warehouse?.allow_preallocate) {
									setDialogConfirm({
										isOpen: true,
										idWh: warehouse?.id,
										title: formatMessage({
										defaultMessage:
											"Khi tắt tồn âm sẽ không thể tiếp tục xử lý các đơn hàng có hàng hoá không còn trong kho.",
										}),
										typeAction: typesAction["UPDATE_PREALLOCATE"],
										preallocateType: !!warehouse?.allow_preallocate
										? preallocateStatus["NOT_ALLOW_PREALLOCATE"]
										: preallocateStatus["ALLOW_PREALLOCATE"],
									});
									return;
								}

								await mutateUpdateWarehouse({
									variables: {
										userUpdateWarehouseInput: {
										id: warehouse?.id,
										allow_preallocate: !!warehouse?.allow_preallocate
											? preallocateStatus["NOT_ALLOW_PREALLOCATE"]
											: preallocateStatus["ALLOW_PREALLOCATE"],
											},
										},
									});
								}}
							/>
					</div>
				)}
				{warehouse?.fulfillment_by == 1 && <div style={{ display: "grid", gridTemplateColumns: "40% auto", gap: "5px 5px", justifyContent: "center" }}>
					<div className="d-flex align-items-center justify-content-end">
						<span className="text-right">{formatMessage({ defaultMessage: "Quản lý vị trí" })}</span>
						<TooltipWrapper note={formatMessage({defaultMessage: "Bật để cấu hình và quản lý vị trí trong kho"})}>
							<i className="fas fa-info-circle fs-14 ml-2"></i>
						</TooltipWrapper>
					</div>
						<SwitchStandalone
							checked={!!warehouse?.is_location_manage}
							disabled={
								user?.is_subuser &&
								!["warehouse_action"]?.some((key) =>
								user?.permissions?.includes(key)
								)
							}
							size="small"
							onChange={() => {
								setDialogConfirm({
								isOpen: true,
								idWh: warehouse?.id,
								title: !!warehouse?.is_location_manage
									? formatMessage(
										{
										defaultMessage:
											"Hệ thống sẽ dừng chạy luồng xử lý tồn kho theo luồng quản lý vị trí. Bạn có đồng ý tắt quản lý theo vị trí cho kho {warehouse_name}?",
										},
										{ warehouse_name: warehouse?.name }
									)
									: formatMessage(
										{
										defaultMessage:
											"Hệ thống sẽ chạy luồng xử lý tồn kho theo luồng quản lý vị trí. Bạn có đồng ý bật quản lý theo vị trí cho kho {warehouse_name}?",
										},
										{ warehouse_name: warehouse?.name }
									),
								typeAction: typesAction["IS_LOCATION_MANAGE"],
								isLocationManage: !warehouse?.is_location_manage,
								});
							}}
						/>
				</div>}
			</td>
			<td style={cellStyle(w.status)}>
				<div className="d-flex align-items-center justify-content-center">
					<SwitchStandalone
						checked={warehouse?.status == 10}
						size="small"
						disabled={
							(user?.is_subuser &&
							!["warehouse_action"]?.some((key) =>
								user?.permissions?.includes(key)
							)) ||
							(warehouse?.is_default && warehouse?.status == 10)
						}
						onChange={async () => {
							const { data } = await mutateEnableWarehouse({
							variables: {
								id: warehouse?.id,
								isEnable: warehouse?.status == 10 ? false : true,
							},
							});

							if (data?.userEnableWarehouse?.success) {
							addToast(
								formatMessage({
								defaultMessage: "Cập nhật trạng thái kho thành công",
								}),
								{ appearance: "success" }
							);
							} else {
							addToast(data?.userEnableWarehouse?.message, {
								appearance: "error",
							});
							}
						}}
					/>
				</div>
			</td>
			<td className="text-center" style={cellStyle(w.actions)}>
				<div className="d-flex justify-content-center align-items-center">
					<Button onClick={setDialogWh}>
						{formatMessage({ defaultMessage: "Cập nhật" })}
					</Button>
				</div>
			</td>
		</tr>
	);
};

export default RowTable;
