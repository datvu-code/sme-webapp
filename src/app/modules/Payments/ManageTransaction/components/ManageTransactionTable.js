import React, { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import Pagination from "../../../../../components/Pagination";
import { TRANSACTION_STATUS_MAP } from "../constant";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../../utils";
import { useMutation } from "@apollo/client";
import mutate_pUpdateTransactionStatus from "../../../../../graphql/mutate_pUpdateTransactionStatus";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import ModalConfirm from "../dialogs/ModalConfirm";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import ModalDetailtransaction from "../dialogs/ModalDetailTransaction";
import Table from "rc-table";
import dayjs from "dayjs";
import mutate_pInvestRequest from "../../../../../graphql/mutate_pInvestRequest";
import client from "../../../../../apollo";
import query_scGetOrderSearch from "../../../../../graphql/query_scGetOrderSearch";
import mutate_pExportTransaction from "../../../../../graphql/mutate_pExportTransaction";
import { HistoryRounded } from "@material-ui/icons";
import Card from "@/ui/common/Card"
import { Tab, ReSelectStandalone, Input, Button } from "@/ui/common";
import { TableBasic } from "@/ui/common";

const queryDetailOrder = async (order_ref_id) => {
	if (!order_ref_id) return null;

	const { data } = await client.query({
		query: query_scGetOrderSearch,
		variables: {
			search_type: 'order_ref_id',
			q: order_ref_id
		},
		fetchPolicy: "network-only",
	});

	return data?.scGetOrder || null;
};

export default function ManageTransactionTable({ dataListTransaction, variables }) {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const { addToast } = useToasts();
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1));
	const [showConfirm, setShowConfirm] = useState(null);
	const [showDetail, setShowDetail] = useState(null);

	const [pUpdateTransactionStatus, { loading: loadingPUpdateTransactionStatus }] = useMutation(mutate_pUpdateTransactionStatus, {
		awaitRefetchQueries: true,
		refetchQueries: ["pListTransaction"],
	});
	const [pInvestRequest, { loading: loadingPInvestRequest }] = useMutation(mutate_pInvestRequest, {
		awaitRefetchQueries: true,
		refetchQueries: ["pListTransaction"],
	});

	const [pExportTransaction, { loading: loadingPExportTransaction }] = useMutation(mutate_pExportTransaction, {
		awaitRefetchQueries: true,
		refetchQueries: ["pGetJobTrackingExport"],
	});

	const page = useMemo(() => {
		try {
			let _page = Number(params?.page);
			if (!Number.isNaN(_page)) {
				return Math.max(1, _page);
			} else {
				return 1;
			}
		} catch (error) {
			return 1;
		}
	}, [params?.page]);

	const limit = useMemo(() => {
		try {
			let _value = Number(params?.limit);
			if (!Number.isNaN(_value)) {
				return Math.max(25, _value);
			} else {
				return 25;
			}
		} catch (error) {
			return 25;
		}
	}, [params?.limit]);

	const totalRecord = dataListTransaction?.pListTransaction?.summary?.total_paging || 0;
	const data = dataListTransaction?.pListTransaction?.data || [];

	const totalPage = Math.ceil(totalRecord / limit);

	const columns = [
		{
			title: formatMessage({ defaultMessage: "Mã thanh toán" }),
			align: "left",
			render: (_, item) => {
				return (
					<OverlayTrigger overlay={<Tooltip>{`Thời gian yêu cầu: ${dayjs(item?.created_at).format("DD/MM/YYYY HH:mm:ss")}`}</Tooltip>}>
						<span>{item?.transaction_ref_id}</span>
					</OverlayTrigger>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Mã giao dịch tham chiếu" }),
			align: "left",
			render: (_, item) => {
				return (
					<span>{item?.service_ref_id}</span>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tài khoản ngân hàng" }),
			align: "left",
			render: (_, item) => (
				<div
					style={{
						gap: "8px",
					}}
					className="d-flex align-items-center"
				>
					{item?.bank?.logo && <img src={item?.bank?.logo} alt="bank logo" style={{ width: 20, height: 20, objectFit: "contain" }} />}
					<span>{item?.bank?.name}</span>
				</div>
			),
		},
		{
			title: formatMessage({ defaultMessage: "Trạng thái" }),
			align: "left",
			render: (_, item) => {
				const statusInfo = TRANSACTION_STATUS_MAP[item?.status] || {};
				return (
					<div
						style={{
							color: statusInfo.color || "black",
						}}
					
					>
						{statusInfo.message || formatMessage({ defaultMessage: "Không xác định" })}
					</div>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tiền cần chuyển" }),
			align: "left",
			render: (_, item) => {
				return (
					<OverlayTrigger overlay={<Tooltip>{`Nội dung: ${item?.content || '--'}`}</Tooltip>}>
						<div>{formatNumberToCurrency(item?.amount || 0)}</div>
					</OverlayTrigger>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tiền thực nhận" }),
			align: "left",
			render: (_, item) => {
				const amount = Number(item?.transfer_amount || 0);
				const isMoneyOut = item?.type === "out";
				const formattedAmount = formatNumberToCurrency(amount);
				const color = isMoneyOut ? "#dc3545" : "#28a745";
				const prefix = isMoneyOut ? "-" : "+";
				return (
					<div
						style={{
							fontWeight: 600,
							color,
						}}
						className="d-flex align-items-center"
					>
						<span className="mr-3">{`${prefix}${formattedAmount}`}</span>
						<span
							className="cursor-pointer"
							onClick={() => {
								setShowDetail({
									show: true,
									transaction_id: item?.id,
								});
							}}
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ff5629" viewBox="0 0 16 16" style={{ flexShrink: 0, opacity: 0.85 }}>
								<path fillRule="evenodd" d="M11 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8m5-4a5 5 0 1 1-10 0 5 5 0 0 1 10 0" />
								<path d="M9.438 11.944c.047.596.518 1.06 1.363 1.116v.44h.375v-.443c.875-.061 1.386-.529 1.386-1.207 0-.618-.39-.936-1.09-1.1l-.296-.07v-1.2c.376.043.614.248.671.532h.658c-.047-.575-.54-1.024-1.329-1.073V8.5h-.375v.45c-.747.073-1.255.522-1.255 1.158 0 .562.378.92 1.007 1.066l.248.061v1.272c-.384-.058-.639-.27-.696-.563h-.668zm1.36-1.354c-.369-.085-.569-.26-.569-.522 0-.294.216-.514.572-.578v1.1zm.432.746c.449.104.655.272.655.569 0 .339-.257.571-.709.614v-1.195z" />
								<path d="M1 0a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h4.083q.088-.517.258-1H3a2 2 0 0 0-2-2V3a2 2 0 0 0 2-2h10a2 2 0 0 0 2 2v3.528c.38.34.717.728 1 1.154V1a1 1 0 0 0-1-1z" />
								<path d="M9.998 5.083 10 5a2 2 0 1 0-3.132 1.65 6 6 0 0 1 3.13-1.567" />
							</svg>
						</span>
					</div>
				);
			},
		},
		{
			title: formatMessage({ defaultMessage: "Mã đơn hàng" }),
			align: "left",
			render: (_, item) => (
				<div
					className="cursor-pointer"
					onClick={async () => {
						const order = await queryDetailOrder(item?.order_ref_id)
						if (order?.id) {
							window.open(`/orders/${order?.id}`, "_blank");
						} else {
							addToast(formatMessage({defaultMessage: 'Đơn hàng không tồn tại'}), {appearance: 'error'})
						}
						// history.push(`/orders/${item?.order_ref_id}`);
					}}
				>
					{item?.order_ref_id}
				</div>
			),
		},
		{
			title: formatMessage({ defaultMessage: "Thao tác" }),
			align: "center",
			render: (_, item) => {
				if (item?.status === 0 || item?.status === 2) {
					return params?.tab != "sepay_gateway" ? (
						<div className="text-primary cursor-pointer" onClick={async () => {
							let { data } = await pInvestRequest({
								variables: {
									order_ref_id: item?.order_ref_id,
								},
							});
							if (data?.pInvestRequest?.success) {
								addToast(formatMessage({ defaultMessage: "Cập nhật trạng thái thành công" }), { appearance: "success" });
							} else {
								addToast(data?.pInvestRequest?.error || formatMessage({ defaultMessage: "Cập nhật trạng thái thất bại" }), { appearance: "error" });
							}
						}}>
							{formatMessage({ defaultMessage: "Cập nhật trạng thái" })}
						</div>
					) : (
						<div
							className="text-primary cursor-pointer"
							onClick={() => {
								setShowConfirm({
									show: true,
									transaction_id: item?.id,
									transaction_ref_id: item?.transaction_ref_id,
								});
							}}
						>
							{formatMessage({ defaultMessage: "Đánh dấu thành công" })}
						</div>
					);
				}
			},
		},
	];
	return (
		<>
			<LoadingDialog show={loadingPUpdateTransactionStatus || loadingPInvestRequest} />
			{showConfirm?.show && (
				<ModalConfirm
					transaction_ref_id={showConfirm?.transaction_ref_id}
					show={showConfirm?.show}
					onHide={() => setShowConfirm(null)}
					onConfirm={async () => {
						let { data } = await pUpdateTransactionStatus({
							variables: {
								transaction_id: +showConfirm?.transaction_id,
								status: 1,
							},
						});
						if (data?.pUpdateTransactionStatus?.success) {
							addToast(formatMessage({ defaultMessage: "Đánh dấu thành công" }), { appearance: "success" });
						} else {
							addToast(data?.pUpdateTransactionStatus?.error || formatMessage({ defaultMessage: "Đánh dấu thất bại" }), { appearance: "error" });
						}
						setShowConfirm(null);
					}}
				/>
			)}
			{showDetail?.show && <ModalDetailtransaction show={showDetail?.show} onHide={() => setShowDetail(null)} transaction_id={showDetail?.transaction_id} />}
			
			<Card isCardInline className="tw-mt-4">
				<div className="d-flex align-items-center justify-content-between">
					<div className="d-flex align-items-center">
						<div>
							<strong>{formatMessage({ defaultMessage: "Tổng số tiền cần chuyển:" })}</strong>{" "}
							{formatNumberToCurrency(
								dataListTransaction?.pListTransaction?.summary
									?.total_amount || 0
							)}{" "}
							đ
						</div>
						<div className="ml-4">
							<strong>{formatMessage({ defaultMessage: "Tổng số tiền thực nhận:" })}</strong>{" "}
							<span style={{ color: "green" }}>
								{formatNumberToCurrency(
									dataListTransaction?.pListTransaction?.summary
										?.total_transfer_amount || 0
								)}{" "}
								đ
							</span>
						</div>
					</div>
					<div className="d-flex align-items-center" style={{gap: 8}}>
						<div>
							<Button
								// className="btn btn-primary btn-elevate w-100"
								onClick={async (e) => {
									e.preventDefault();
									let {data} = await pExportTransaction({
										variables: {
											filters: variables
										}
									})
									if(data?.pExportTransaction?.success) {
										addToast(formatMessage({defaultMessage: 'Yêu cầu xuất dữ liệu thành công'}), {appearance: 'success'})
										history.push(`/payment/history-export-file?tab=${params?.tab || ''}`)
									} else {
										addToast(data?.pExportTransaction?.message || formatMessage({defaultMessage: 'Yêu cầu xuất dữ liệu thất bại'}), {appearance: 'error'})
									}
								}}
								// style={{ flex: 1 }}
							>
								{formatMessage({ defaultMessage: "Xuất dữ liệu" })}
							</Button>
						</div>
						<div>
							<Button
								// className="btn btn-secondary btn-elevate"
								variant="secondary"
								onClick={(e) => {
									e.preventDefault();
									history.push(`/payment/history-export-file?tab=${params?.tab || ''}`)
								}}
							>
								<HistoryRounded/>
							</Button>
						</div>
					</div>
				</div>
			</Card>
			<TableBasic
				// className="upbase-table"
				columns={columns}
				data={data}
				// emptyText={
				// 	<div className="d-flex flex-column align-items-center justify-content-center my-10">
				// 		<img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
				// 		<span className="mt-4">{formatMessage({ defaultMessage: "Không có dữ liệu" })}</span>
				// 	</div>
				// }
				// tableLayout="auto"
				// sticky={{ offsetHeader: 43 }}
				headerSticky
				pagination={{
					page,
					totalPage,
					limit,
					totalRecord,
					count: data?.length || 0,
					basePath: location.pathname
				}}
			/>
		</>
	);
}
