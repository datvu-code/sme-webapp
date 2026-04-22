/**
 * Cell components for fail-delivery order table (TableCard layout, aligned with OrderRow.js logic).
 */
import React, { Fragment, memo, useCallback, useMemo, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { formatNumberToCurrency } from "../../../../../../utils";
import { DropdownWrapper } from "@/ui/common/Dropdown";
import OrderProductRow from "../../OrderProductRow";
import OrderSmeProductRow from "../../../order-list/OrderSmeProductRow";
import { SOURCE } from "../../../source";
import {
  DAMAGED_STATUS,
  DAMAGED_STATUS_DAMAGED,
  DISPUTE_DEADLINE_STATUS_EXPIRED,
  DISPUTE_FAILED,
  DISPUTE_IN_PROGRESS,
  DISPUTE_NOT_ALLOWED,
  DISPUTE_SUCCESS,
  REASON_DISPUTE_FAIL_DETAIL,
} from "../../../refund-order/utils/contants";
import ModalReason from "../../../refund-order/OrderRefundTable/components/ModalReason";
import ModalUpdateComplaintDeadline from "../../Dialog/ModalUpdateComplaintDeadline";

const InfoIconFa = () => <i className="fs-14 mx-1 fas fa-info-circle" />;

/** Product column: order items list + expand/collapse */
export const FailDeliveryProductCell = memo(
  ({ order, rowState = {}, setRowState, smeVariants, loadingSmeVariant, formatMessage }) => {
    const showOrHide = rowState.showOrHide ?? false;
    const orderItems = order?.orderItems ?? [];
    const canExpand = orderItems.length > 3;
    const visibleItems = canExpand && !showOrHide ? orderItems.slice(0, 3) : orderItems;

    return (
      <div className="p-0" style={{ minHeight: 0 }}>
        {visibleItems?.map((item, index, arr) => {
          const isBorder = index + 1 < arr.length;
          const smeVariant = smeVariants?.find((v) => v?.id == item?.sme_variant_id);
          return (
            <Fragment key={`item-${item?.id ?? index}`}>
              {order?.source !== SOURCE.MANUAL ? (
                <OrderProductRow
                  refProductId={item.ref_product_id}
                  ref_variant_id={item.ref_variant_id}
                  isGift={item?.is_gift}
                  connector_channel_code={item.connector_channel_code}
                  product_name={item.product_name}
                  variant_name={item.variant_name}
                  errOrder={item.warehouse_error_message || null}
                  variant_image={item.variant_image}
                  variant_sku={item.variant_sku}
                  quantity_purchased={item.quantity_purchased}
                  ref_store_id={order.ref_store_id}
                  isBorder={isBorder}
                />
              ) : (
                <OrderSmeProductRow
                  imageSize={40}
                  smeVariant={smeVariant}
                  refProductId={item.ref_product_id}
                  ref_variant_id={item.ref_variant_id}
                  isGift={item?.is_gift}
                  loadingSmeVariant={loadingSmeVariant}
                  connector_channel_code={item.connector_channel_code}
                  product_name={item.product_name}
                  variant_name={item.variant_name}
                  errOrder={item.warehouse_error_message || null}
                  variant_image={item.variant_image}
                  variant_sku={item.variant_sku}
                  quantity_purchased={item.quantity_purchased}
                  ref_store_id={order.ref_store_id}
                  isBorder={isBorder}
                />
              )}
            </Fragment>
          );
        })}
        {canExpand && (
          <div className="d-flex align-items-center pt-2">
            <span style={{ height: 1, backgroundColor: "rgba(0,0,0,0.15)", flex: 1 }} />
            <button
              type="button"
              className="btn btn-link font-weight-normal mx-4 p-0 border-0 bg-transparent"
              style={{ color: "rgba(0,0,0,0.85)" }}
              onClick={() => setRowState?.({ showOrHide: !showOrHide })}
            >
              {showOrHide
                ? formatMessage({ defaultMessage: "Thu gọn" })
                : formatMessage({ defaultMessage: "Xem thêm" })}
            </button>
            <span style={{ height: 1, backgroundColor: "rgba(0,0,0,0.15)", flex: 1 }} />
          </div>
        )}
      </div>
    );
  }
);

/** Total column */
export const FailDeliveryTotalCell = memo(({ order }) => (
  <div className="d-flex flex-column tw-pt-4 tw-pb-1">
    <div className="pb-2">{formatNumberToCurrency(order?.paid_price)} đ</div>
    <div>{order?.payment_method || ""}</div>
  </div>
));

/** Platform status column */
export const FailDeliveryPlatformStatusCell = memo(({ order }) => (
  <div className="tw-pt-4 tw-pb-1">{order?.platform_status_text}</div>
));

/** Dispute column: status, deadline (block Hết hạn/Quá hạn like OrderRow), damaged badge */
export const FailDeliveryDisputeCell = memo(
  ({
    order,
    rowState = {},
    setRowState,
    updateDisputeInfo,
    formatMessage,
  }) => {
    const complaintStatus =
      order?.dispute_status_text != (null || undefined || "")
        ? order?.dispute_status_text
        : formatMessage({ defaultMessage: "Chưa khiếu nại" });

    const complaintDeadline = useMemo(() => {
      if (order?.dispute_deadline) return dayjs(order.dispute_deadline * 1000);
      return null;
    }, [order?.dispute_deadline]);

    const complaintTime = useMemo(() => {
      if (!complaintDeadline) return "--";
      return complaintDeadline.format("DD/MM/YYYY HH:mm");
    }, [complaintDeadline]);

    const complaintTimeRemaining = useMemo(() => {
      if (!complaintDeadline) return null;
      const now = dayjs();
      if (complaintDeadline.isBefore(now)) return null;
      const diffMs = complaintDeadline.valueOf() - now.valueOf();
      const totalMinutes = Math.floor(diffMs / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes - days * 60 * 24) / 60);
      const minutes = totalMinutes - days * 60 * 24 - hours * 60;
      const parts = [];
      if (days > 0) parts.push(`${days} ${formatMessage({ defaultMessage: "ngày" })}`);
      if (hours > 0) parts.push(`${hours} ${formatMessage({ defaultMessage: "giờ" })}`);
      if (days === 0 && hours === 0 && minutes > 0) {
        parts.push(`${minutes} ${formatMessage({ defaultMessage: "phút" })}`);
      }
      if (parts.length === 0) return null;
      return parts.join(" ");
    }, [complaintDeadline, formatMessage]);

    const isComplaintExpired = useMemo(() => {
      if (!complaintDeadline) return false;
      if (order?.dispute_deadline_status == DISPUTE_DEADLINE_STATUS_EXPIRED) return true;
      return complaintDeadline.isBefore(dayjs());
    }, [complaintDeadline, order?.dispute_deadline_status]);

    const complaintDaysRemaining = useMemo(() => {
      if (!complaintDeadline) return null;
      const now = dayjs();
      if (complaintDeadline.isBefore(now)) return null;
      const diffMs = complaintDeadline.valueOf() - now.valueOf();
      const totalMinutes = Math.floor(diffMs / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      return days;
    }, [complaintDeadline]);

    const complaintExpiryText = useMemo(() => {
      if (!complaintTimeRemaining) return null;
      return `${formatMessage({ defaultMessage: "Hết hạn sau" })}: ${complaintTimeRemaining}`;
    }, [complaintTimeRemaining, formatMessage]);

    const currentReasonFailOption = useMemo(() => {
      if (!order?.dispute_fail_reason) return null;
      return REASON_DISPUTE_FAIL_DETAIL?.find((o) => o?.value == order?.dispute_fail_reason) || null;
    }, [order?.dispute_fail_reason]);

    const renderDamagedCard = () => {
      if (
        order?.dispute_status !== DISPUTE_FAILED ||
        order?.is_damaged !== DAMAGED_STATUS_DAMAGED
      ) {
        return null;
      }
      const damagedLabel = DAMAGED_STATUS.find((s) => s.value == DAMAGED_STATUS_DAMAGED)?.label;
      return (
        <div
          style={{
            border: "1px solid #FFA800",
            padding: "5px 10px",
            borderRadius: "5px",
            background: "#FFF7E6",
            color: "#D48806",
            fontWeight: 500,
            display: "inline-block",
          }}
        >
          {damagedLabel}
        </div>
      );
    };

    if (!["shopee", "tiktok"].includes(order?.connector_channel_code)) {
      return <div className="tw-pt-4 tw-pb-1">--</div>;
    }

    return (
      <div className="d-flex flex-column tw-pt-4 tw-pb-1">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              display: "inline-block",
              backgroundColor: "#fff",
              border: "1px solid #e0e0e0",
              borderRadius: "5px",
              padding: "5px 10px",
              color: "#333",
              fontSize: "13px",
              marginBottom: 4,
            }}
          >
            {complaintStatus}
          </span>
          {order?.dispute_status == DISPUTE_FAILED && (
            <OverlayTrigger
              overlay={
                <Tooltip>
                  <span>
                    {formatMessage({ defaultMessage: "Lý do" })}:{" "}
                    {currentReasonFailOption?.label ?? order?.dispute_fail_reason ?? "--"}
                  </span>
                </Tooltip>
              }
            >
              <span className="mr-2">
                <InfoIconFa />
              </span>
            </OverlayTrigger>
          )}
        </div>
        {!order?.dispute_status && (complaintExpiryText || isComplaintExpired) && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <p
              style={{
                display: "flex",
                alignItems: "center",
                whiteSpace: "nowrap",
                gap: 4,
                margin: 0,
                color:
                  isComplaintExpired ||
                  (complaintDaysRemaining !== null && complaintDaysRemaining < 2)
                    ? "#ff5629"
                    : "inherit",
              }}
            >
              {isComplaintExpired
                ? formatMessage({ defaultMessage: "Quá hạn khiếu nại" })
                : complaintExpiryText}
            </p>
            <OverlayTrigger
              overlay={
                <Tooltip
                  style={{
                    maxWidth: "250px",
                    wordWrap: "break-word",
                    whiteSpace: "normal",
                  }}
                >
                  <span>
                    {formatMessage({ defaultMessage: "Hạn khiếu nại" })}: {complaintTime}.{" "}
                    {formatMessage({
                      defaultMessage:
                        "Dữ liệu có thể khác biệt so với sàn do không có sẵn từ API của sàn, hệ thống tự động tính toán để hỗ trợ theo dõi và xử lý khiếu nại kịp thời.",
                    })}
                  </span>
                </Tooltip>
              }
            >
              <span style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}>
                <InfoIconFa />
              </span>
            </OverlayTrigger>
          </div>
        )}
        <p>{renderDamagedCard()}</p>
      </div>
    );
  }
);

/** Time column - same as OrderRow: bắt đầu hoàn về (with tooltip), trở về, xử lý trả hàng */
export const FailDeliveryTimeCell = memo(({ order, formatMessage }) => (
  <div className="tw-pt-4 tw-pb-1" style={{ minWidth: 0, wordBreak: "break-word", overflowWrap: "break-word" }}>
    <div>
      <span style={{ display: "inline-flex", alignItems: "center", flexWrap: "wrap", gap: "2px" }}>
        <span>{formatMessage({ defaultMessage: "Thời gian bắt đầu hoàn về" })}</span>
        <OverlayTrigger
          overlay={
            <Tooltip>
              <span>Thời điểm đơn vị vận chuyển xác nhận giao hàng không thành công</span>
            </Tooltip>
          }
        >
          <span
            className="ml-1"
            style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", verticalAlign: "middle", flexShrink: 0 }}
          >
            <InfoIconFa />
          </span>
        </OverlayTrigger>
        <span>:</span>
      </span>{" "}
      {order?.reverse_request_time
        ? dayjs(order?.reverse_request_time * 1000).format("DD/MM/YYYY HH:mm ")
        : "--"}
    </div>
    <div className="my-2">
      {formatMessage({ defaultMessage: "Thời gian trở về" })}: <br />{" "}
      {order?.returned_time
        ? dayjs(order?.returned_time * 1000).format("DD/MM/YYYY HH:mm ")
        : "--"}
    </div>
    {order?.returnWarehouseImport && (
      <div>
        {formatMessage({ defaultMessage: "Thời gian xử lý trả hàng" })}: <br />{" "}
        {dayjs(order?.returnWarehouseImport?.created_at).format("DD/MM/YYYY HH:mm ")}
      </div>
    )}
  </div>
));

/** Shipping column */
export const FailDeliveryShippingCell = memo(({ order, formatMessage }) => (
  <div className="d-flex flex-column tw-pt-4 tw-pb-1">
    {order?.logisticsPackages?.map((pkg) => (
      <div key={`logistic-${pkg.id}`} className="d-flex flex-column mb-2">
        <p className="my-0">{pkg?.shipping_carrier}</p>
        <p className="text-secondary-custom my-0">
          {formatMessage({ defaultMessage: "Mã vận đơn" })}:
        </p>
        <p className="my-0">{pkg?.tracking_number ?? "--"}</p>
      </div>
    ))}
    {(!order?.logisticsPackages || order?.logisticsPackages?.length === 0) && (
      <p className="text-secondary-custom my-0">
        {formatMessage({ defaultMessage: "Mã vận đơn" })}: --
      </p>
    )}
  </div>
));

/** Actions column: DropdownWrapper + ModalReason + ModalUpdateComplaintDeadline (like OrderRow) */
export const FailDeliveryActionsCell = memo(
  ({
    order,
    params,
    rowState = {},
    setRowState,
    updateDisputeInfo,
    loadingUpdateDispute,
    coReloadOrder,
    setDataOrder,
    setDataOrderDetail,
    setDataCancellationReason,
    setDataRepositoryNote,
    setStateUpsertReason,
    formatMessage,
  }) => {
    const [showModalComplaintDeadline, setShowModalComplaintDeadline] = useState(false);
    const showModalReason = rowState.showModalReason ?? false;
    const modalReasonMode = rowState.modalReasonMode;
    const reasonFailOption = rowState.reasonFailOption ?? null;
    const isManual = order?.source === SOURCE.MANUAL;

    const currentReasonFailOption = useMemo(() => {
      if (!order?.dispute_fail_reason) return null;
      return REASON_DISPUTE_FAIL_DETAIL?.find((o) => o?.value == order?.dispute_fail_reason) || null;
    }, [order?.dispute_fail_reason]);

    const setPatch = useCallback(
      (patch) => setRowState?.(patch),
      [setRowState]
    );

    const actionOptions = useMemo(() => {
      const opts = [];

      opts.push({
        label: formatMessage({ defaultMessage: "Chi tiết" }),
        authKeys: ["refund_order_detail_view"],
        onClick: () => window.open(`/orders/${order?.id}`, "_blank"),
      });

      const isShowDetailChannelAction =
        order?.source === SOURCE.PLATFORM && order?.connector_channel_code === "tiktok";
      if (isShowDetailChannelAction) {
        opts.push({
          label: formatMessage({ defaultMessage: "Chi tiết trên sàn" }),
          onClick: () => {
            if (order?.connector_channel_code === "tiktok") {
              window.open(
                `https://seller-vn.tiktok.com/order/detail?order_no=${order.ref_id}&shop_region=VN`,
                "_blank"
              );
            }
          },
        });
      }

      if (!params?.is_old_order) {
        opts.push({
          label: formatMessage({ defaultMessage: "Tải lại" }),
          onClick: () => coReloadOrder?.([order?.id]),
        });
      }

      if (
        (order?.return_process_status === "returned_logistic" ||
          order?.return_process_status === "returned_wh" ||
          order?.return_process_status === "returning") &&
        !params?.is_old_order
      ) {
        opts.push({
          label: formatMessage({ defaultMessage: "Xử lý trả hàng" }),
          authKeys: ["refund_order_import_warehouse"],
          onClick: () => setDataOrder?.(order),
        });
      }

      const isShowActionAddReason = !isManual && !params?.is_old_order && typeof setStateUpsertReason === "function";
      if (isShowActionAddReason) {
        opts.push({
          label: formatMessage({ defaultMessage: "Bổ sung nguyên nhân" }),
          authKeys: ["refund_order_add_cancel_note"],
          onClick: () =>
            setStateUpsertReason({
              type: "upsert",
              data: order,
            }),
        });
      }

        if (["shopee", "tiktok"].includes(order?.connector_channel_code)) {
        if (["tiktok", "shopee"].includes(order?.connector_channel_code) && !order.dispute_status) {
          opts.push({
            label: formatMessage({ defaultMessage: "Cập nhật hạn khiếu nại" }),
            authKeys: ["refund_order_dispute"],
            onClick: () => setShowModalComplaintDeadline(true),
          });
        }
        if (!order?.dispute_status) {
          opts.push({
            label: formatMessage({ defaultMessage: "Đang khiếu nại" }),
            authKeys: ["refund_order_dispute"],
            onClick: () =>
              updateDisputeInfo?.({
                variables: { order_id: order.id, dispute_status: DISPUTE_IN_PROGRESS },
              }),
          });
          opts.push({
            label: formatMessage({ defaultMessage: "Không khiếu nại" }),
            authKeys: ["refund_order_dispute"],
            onClick: () =>
              updateDisputeInfo?.({
                variables: { order_id: order.id, dispute_status: DISPUTE_NOT_ALLOWED },
              }),
          });
        }
        if (order?.dispute_status == DISPUTE_IN_PROGRESS) {
          opts.push({
            label: formatMessage({ defaultMessage: "Khiếu nại thành công" }),
            authKeys: ["refund_order_dispute"],
            onClick: () =>
              updateDisputeInfo?.({
                variables: { order_id: order.id, dispute_status: DISPUTE_SUCCESS },
              }),
          });
          opts.push({
            label: formatMessage({ defaultMessage: "Khiếu nại thất bại" }),
            authKeys: ["refund_order_dispute"],
            onClick: () =>
              setPatch({
                showModalReason: true,
                modalReasonMode: "set_failed",
                reasonFailOption: null,
              }),
          });
        }
        if (order?.dispute_status == DISPUTE_FAILED && !order?.dispute_fail_reason) {
          opts.push({
            label: formatMessage({ defaultMessage: "Cập nhật lý do thất bại" }),
            authKeys: ["refund_order_dispute"],
            onClick: () =>
              setPatch({
                showModalReason: true,
                modalReasonMode: "edit_reason",
                reasonFailOption: currentReasonFailOption ?? null,
              }),
          });
        }
      }

      return opts;
    }, [
      order,
      params?.is_old_order,
      formatMessage,
      setPatch,
      currentReasonFailOption,
      updateDisputeInfo,
      coReloadOrder,
      setDataOrder,
      setStateUpsertReason,
    ]);

    return (
      <div className="tw-pt-4 tw-pb-1 text-center" style={{ position: "relative", zIndex: 10 }}>
        <DropdownWrapper
          toggle={formatMessage({ defaultMessage: "Chọn" })}
          options={actionOptions}
          drop="down"
          showChevron
        />
        <ModalReason
          show={showModalReason}
          onHide={() =>
            setPatch({ showModalReason: false, modalReasonMode: null, reasonFailOption: null })
          }
          reasonFailOption={reasonFailOption}
          setReasonFailOption={(opt) => setPatch({ reasonFailOption: opt ?? null })}
          onConfirm={(option) => {
            if (!option?.value || !updateDisputeInfo) return;
            if (modalReasonMode === "set_failed") {
              updateDisputeInfo({
                variables: {
                  order_id: order.id,
                  dispute_status: DISPUTE_FAILED,
                  is_damaged: DAMAGED_STATUS_DAMAGED,
                  dispute_fail_reason: option.value,
                },
              });
            } else if (modalReasonMode === "edit_reason") {
              updateDisputeInfo({
                variables: {
                  order_id: order.id,
                  dispute_fail_reason: option.value,
                },
              });
            }
          }}
        />
        <ModalUpdateComplaintDeadline
          show={showModalComplaintDeadline}
          onHide={() => setShowModalComplaintDeadline(false)}
          order={order}
          loading={loadingUpdateDispute}
          onConfirm={(unixDeadline) => {
            if (updateDisputeInfo) {
              updateDisputeInfo({
                variables: { order_id: order.id, dispute_deadline: unixDeadline },
              });
            }
            setShowModalComplaintDeadline(false);
          }}
        />
      </div>
    );
  }
);
