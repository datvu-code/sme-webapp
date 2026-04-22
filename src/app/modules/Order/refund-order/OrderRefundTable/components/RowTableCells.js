import dayjs from "dayjs";
import React, { memo, useCallback, useMemo, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useMutation } from "@apollo/client";
import HoverImage from "../../../../../../components/HoverImage";
import InfoProduct from "../../../../../../components/InfoProduct";
import EditVertical from "../../../return-order/EditVertical";
import { detailsOrderSeller } from "./InformationLine";
import { SOURCE } from "../../../source";
import { InfoIcon } from "../../../order-v2/Icon";
import { DropdownWrapper } from "@/ui/common/Dropdown";
import {
  DAMAGED_STATUS,
  DAMAGED_STATUS_DAMAGED,
  DISPUTE_DEADLINE_STATUS,
  DISPUTE_DEADLINE_STATUS_EXPIRED,
  DISPUTE_EXPIRING_SOON,
  DISPUTE_FAILED,
  DISPUTE_IN_PROGRESS,
  DISPUTE_NOT_ALLOWED,
  DISPUTE_SUCCESS,
  REASON_DISPUTE_FAIL_DETAIL,
} from "../../utils/contants";
import ModalReason from "./ModalReason";
import ModalUpdateComplaintDeadline from "./ModalUpdateComplaintDeadline";
import mutate_coUpdateInfoDisputeReturnOrder from "../../../../../../graphql/mutate_coUpdateInfoDisputeReturnOrder";
import { useToasts } from "react-toast-notifications";

const InfoIconFa = () => <i className="fs-14 mx-1 fas fa-info-circle" />;

const openFloorProducts = (connector_channel_code, ref_store_id, refProductId, ref_variant_id) => {
  let url = "";
  switch (connector_channel_code) {
    case "shopee":
      if (!ref_store_id || !refProductId) return;
      url = `https://shopee.vn/product/${ref_store_id}/${refProductId}`;
      break;
    case "lazada":
      if (!refProductId || !ref_variant_id) return;
      url = `https://www.lazada.vn/-i${refProductId}-s${ref_variant_id}.html`;
      break;
    case "tiktok":
      if (!refProductId) return;
      url = `https://oec-api.tiktokv.com/view/product/${refProductId}`;
      break;
    default:
      break;
  }
  window.open(url || "", "_blank");
};

/** Cột 1: Thông tin sản phẩm */
export const RefundOrderProductCell = memo(
  ({ returnOrder, rowState = {}, setRowState, formatMessage }) => {
    const showOrHide = rowState.showOrHide ?? false;
    const orderInreturnOrderItems = returnOrder?.returnOrderItems?.map((or) => or?.orderItem) ?? [];
    const returnOrderItems = returnOrder?.returnOrderItems ?? [];
    let getThreeProduct = [];
    let allProducts = [];
    if (orderInreturnOrderItems?.length > 3) {
      getThreeProduct = orderInreturnOrderItems.slice(0, 3);
      allProducts = orderInreturnOrderItems;
    }
    const visibleItems =
      getThreeProduct.length >= 1 ? (!showOrHide ? getThreeProduct : allProducts) : orderInreturnOrderItems;

    return (
      <div className="p-0" style={{ minHeight: 0 }}>
        {visibleItems?.map((orderItem, index, arr) => (
          <div
            className="d-flex row w-100 m-0 py-4"
            key={index}
            style={{
              borderBottom:
                arr?.length > 1 && index < arr.length - 1 ? "0.5px solid #f0f0f0" : "none",
              height:
                orderInreturnOrderItems?.length > 1 || getThreeProduct?.length >= 1 ? "auto" : "100%",
            }}
          >
            <div className="col-11 d-flex flex-row tw-px-0" style={{ verticalAlign: "top", height: "100%", minWidth: 0, padding: 0 }}>
              <div
                className="mr-6 flex-shrink-0"
                style={{
                  backgroundColor: "#F7F7FA",
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  overflow: "hidden",
                  minWidth: 40,
                  cursor: "pointer",
                }}
                onClick={(e) => e.preventDefault()}
              >
                <HoverImage
                  size={{ width: 320, height: 320 }}
                  defaultSize={{ width: 40, height: 40 }}
                  url={orderItem?.variant_image || orderItem?.variant_image_handled}
                />
              </div>
              <div className="tw-min-w-0 tw-flex-1 tw-overflow-hidden">
                <InfoProduct
                  short
                  isSingle
                  name={orderItem?.product_name}
                  sku={orderItem?.variant_sku}
                  url={() =>
                    openFloorProducts(
                      orderItem?.connector_channel_code,
                      returnOrder?.order?.ref_store_id,
                      orderItem?.ref_product_id,
                      orderItem?.ref_variant_id
                    )
                  }
                  productOrder
                />
                <div className="tw-truncate" style={{ maxWidth: "100%" }}>
                  {(orderItem?.variant_name || "").localeCompare(orderItem?.product_name || "") !== 0 &&
                    orderItem?.variant_name}
                </div>
              </div>
            </div>
            <div className="col-1 px-0 tw-pl-2" style={{ verticalAlign: "center" }}>
              <span style={{ fontSize: 12 }} className="mr-1">
                x
              </span>
              {returnOrderItems[index]?.return_quantity}
            </div>
          </div>
        ))}
        {getThreeProduct.length >= 1 && (
          <div className="d-flex align-items-center pt-2">
            <span style={{ height: 1, backgroundColor: "rgba(0,0,0,0.15)", flex: 1 }} />
            <button
              type="button"
              className="btn btn-link font-weight-normal mx-4 p-0 border-0 bg-transparent"
              style={{ color: "rgba(0,0,0,0.85)" }}
              onClick={() => { if (setRowState) setRowState({ showOrHide: !showOrHide }); }}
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

/** Cột 2: Tổng tiền hoàn */
export const RefundOrderTotalCell = memo(({ returnOrder }) => {
  const returnOrderItems = returnOrder?.returnOrderItems ?? [];
  const totalPriceOrder = returnOrderItems
    .map((orIt) => orIt?.return_quantity)
    .reduce((a, c) => a + c, 0);
  return (
    <div className="d-flex flex-column pt-4 pb-1">
      <div className="pb-2">
        {totalPriceOrder > 0 &&
          new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
            returnOrder.refund_total
          )}{" "}
      </div>
    </div>
  );
});

/** Cột 3: Trạng thái sàn TMĐT */
export const RefundOrderPlatformStatusCell = memo(({ returnOrder }) => (
  <div className="pt-4 pb-1">{returnOrder?.platform_status_text}</div>
));

/** Cột 4: Trạng thái khiếu nại */
export const RefundOrderDisputeCell = memo(
  ({ returnOrder, params, loading, rowState = {}, setRowState, refetch }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const showModalReason = rowState.showModalReason ?? false;
    const modalReasonMode = rowState.modalReasonMode ?? null;
    const reasonFailOption = rowState.reasonFailOption ?? null;

    const [updateDisputeInfo] = useMutation(mutate_coUpdateInfoDisputeReturnOrder, {
      onCompleted: (data) => {
        if (typeof refetch === "function") refetch();
        if (data?.coUpdateInfoDisputeReturnOrder?.success) {
          addToast(data?.coUpdateInfoDisputeReturnOrder?.message, { appearance: "success" });
        } else {
          addToast(data?.coUpdateInfoDisputeReturnOrder?.message, { appearance: "error" });
        }
      },
    });

    const complaintStatus =
      returnOrder?.dispute_status_text != (null || undefined || "")
        ? returnOrder?.dispute_status_text
        : formatMessage({ defaultMessage: "Chưa khiếu nại" });

    const complaintDeadline = useMemo(() => {
      if (returnOrder?.dispute_deadline) return dayjs(returnOrder?.dispute_deadline * 1000);
      return null;
    }, [returnOrder?.dispute_deadline]);

    const complaintTime = complaintDeadline ? complaintDeadline.format("DD/MM/YYYY HH:mm") : "--";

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
      if (days === 0 && hours === 0 && minutes > 0)
        parts.push(`${minutes} ${formatMessage({ defaultMessage: "phút" })}`);
      return parts.length === 0 ? null : parts.join(" ");
    }, [complaintDeadline, formatMessage]);

    const isComplaintExpired = useMemo(() => {
      if (!complaintDeadline) return false;
      if (returnOrder?.dispute_deadline_status == DISPUTE_DEADLINE_STATUS_EXPIRED) return true;
      return complaintDeadline.isBefore(dayjs());
    }, [complaintDeadline, returnOrder?.dispute_deadline_status]);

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

    const complaintTimeStatus = useMemo(() => {
      if (!complaintDeadline) return null;
      if (returnOrder?.dispute_deadline_status === DISPUTE_DEADLINE_STATUS_EXPIRED)
        return (
          DISPUTE_DEADLINE_STATUS.find((s) => s.value === DISPUTE_DEADLINE_STATUS_EXPIRED)?.label ?? null
        );
      if (returnOrder?.dispute_expiring_soon === 1)
        return DISPUTE_EXPIRING_SOON.find((s) => s.value === 1)?.label ?? null;
      return null;
    }, [complaintDeadline, returnOrder?.dispute_deadline_status, returnOrder?.dispute_expiring_soon]);

    const currentReasonFailOption = useMemo(() => {
      if (!returnOrder?.dispute_fail_reason) return null;
      return (
        REASON_DISPUTE_FAIL_DETAIL?.find((o) => o?.value === returnOrder?.dispute_fail_reason) ?? null
      );
    }, [returnOrder?.dispute_fail_reason]);

    const renderDamagedCard = () => {
      if (
        returnOrder?.dispute_status !== DISPUTE_FAILED ||
        returnOrder?.is_damaged !== DAMAGED_STATUS_DAMAGED
      )
        return null;
      const damagedLabel = DAMAGED_STATUS.find((s) => s.value === DAMAGED_STATUS_DAMAGED)?.label;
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

    if (!["shopee", "tiktok"].includes(returnOrder?.connector_channel_code))
      return <div className="pt-4 pb-1" />;

    return (
      <div className="pt-4 pb-1">
        {loading && <span className="spinner spinner-primary" />}
        <div className="d-flex flex-column">
          <div>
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
              {returnOrder?.dispute_status === DISPUTE_FAILED && (
              <OverlayTrigger
                overlay={
                  <Tooltip>
                    <span>
                      {formatMessage({ defaultMessage: "Lý do" })}:{" "}
                      {currentReasonFailOption?.label ?? returnOrder?.dispute_fail_reason ?? "--"}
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
          </div>
          {!returnOrder?.dispute_status && (
            <>
              {(complaintExpiryText || isComplaintExpired) && (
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
            </>
          )}
          <p>{renderDamagedCard()}</p>
        </div>
        <ModalReason
          show={showModalReason}
          onHide={() => {
            if (setRowState) setRowState({ showModalReason: false, modalReasonMode: null, reasonFailOption: null });
          }}
          reasonFailOption={reasonFailOption}
          setReasonFailOption={(v) => { if (setRowState) setRowState({ reasonFailOption: v }); }}
          onConfirm={(option) => {
            if (!option?.value) return;
            if (modalReasonMode === "set_failed") {
              updateDisputeInfo({
                variables: {
                  return_order_id: returnOrder.id,
                  dispute_status: DISPUTE_FAILED,
                  is_damaged: DAMAGED_STATUS_DAMAGED,
                  dispute_fail_reason: option.value,
                },
              });
            } else if (modalReasonMode === "edit_reason") {
              updateDisputeInfo({
                variables: {
                  return_order_id: returnOrder.id,
                  dispute_fail_reason: option.value,
                },
              });
            }
            if (setRowState) setRowState({ showModalReason: false, modalReasonMode: null, reasonFailOption: null });
          }}
        />
      </div>
    );
  }
);

/** Cột 5: Thời gian */
export const RefundOrderTimeCell = memo(({ returnOrder, formatMessage }) => (
  <div className="pt-4 pb-1" style={{ display: "flex", flexDirection: "column" }}>
    <span className="mb-2">
      {formatMessage({ defaultMessage: "Thời gian tạo hoàn" })}:{" "}
      {returnOrder?.reverse_request_time
        ? dayjs(returnOrder.reverse_request_time * 1000).format("DD/MM/YYYY HH:mm")
        : "--"}
    </span>
    <span className="mb-2">
      {formatMessage({ defaultMessage: "Thời gian trở về" })}:{" "}
      {returnOrder?.returned_time
        ? dayjs(returnOrder.returned_time * 1000).format("DD/MM/YYYY HH:mm")
        : "--"}
    </span>
    {returnOrder?.returnWarehouseImport && (
      <span>
        {formatMessage({ defaultMessage: "Thời gian xử lý trả hàng" })}: <br />
        {returnOrder?.returnWarehouseImport?.created_at
          ? dayjs(returnOrder.returnWarehouseImport.created_at).format("DD/MM/YYYY HH:mm")
          : "--"}
      </span>
    )}
  </div>
));

/** Cột 6: Thông tin đơn */
export const RefundOrderOrderInfoCell = memo(({ returnOrder, params, formatMessage }) => {
  const isManual = returnOrder?.source === SOURCE.MANUAL;
  return (
    <div className="pt-4 pb-1 d-flex flex-column" style={{ maxWidth: 180 }}>
      <div className="d-flex flex-column mb-2">
        <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: "Mã đơn hàng" })}:</p>
        <p className="my-0">{returnOrder?.order?.ref_id}</p>
        <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: "Mã vận đơn trả hàng" })}:</p>
        <p className="my-0">{returnOrder?.tracking_number ?? "--"}</p>
        <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: "Mã vận đơn - ĐVVC" })}:</p>
        <div className="my-0 d-flex">
          {returnOrder?.shipping_tracking_number ?? "--"}
          {!isManual && !params?.is_old_order && (
            <EditVertical
              varibles={{
                id: returnOrder?.id,
                shipping_tracking_number: returnOrder?.shipping_tracking_number || "",
              }}
              title={formatMessage({ defaultMessage: "Mã vận đơn - ĐVVC" })}
            />
          )}
        </div>
      </div>
    </div>
  );
});

/** Cột 7: Thao tác */
export const RefundOrderActionsCell = memo(
  ({ returnOrder, params, openModal, setOpenModal, setIdOrder, rowState = {}, setRowState, refetch }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const isManual = returnOrder?.source === SOURCE.MANUAL;
    const [showModalComplaintDeadline, setShowModalComplaintDeadline] = useState(false);
    const currentReasonFailOption = useMemo(() => {
      if (!returnOrder?.dispute_fail_reason) return null;
      return (
        REASON_DISPUTE_FAIL_DETAIL?.find((o) => o?.value === returnOrder?.dispute_fail_reason) ?? null
      );
    }, [returnOrder?.dispute_fail_reason]);

    const [updateDisputeInfo, { loading: loadingUpdateDispute }] = useMutation(mutate_coUpdateInfoDisputeReturnOrder, {
      onCompleted: (data) => {
        if (typeof refetch === "function") refetch();
        if (data?.coUpdateInfoDisputeReturnOrder?.success) {
          addToast(data?.coUpdateInfoDisputeReturnOrder?.message, { appearance: "success" });
        } else {
          addToast(data?.coUpdateInfoDisputeReturnOrder?.message, { appearance: "error" });
        }
      },
    });

    const actionOptions = useMemo(() => {
      const opts = [];
      const isShopee = returnOrder?.connector_channel_code === "shopee";

      if (!isManual) {
        opts.push({
          label: (
            <>
              {formatMessage({ defaultMessage: "Chi tiết trên sàn" })}
              {isShopee && (
                <InfoIcon
                  text={formatMessage({
                    defaultMessage: "Chỉ điều hướng đến màn danh sách đơn hàng",
                  })}
                />
              )}
            </>
          ),
          onClick: () =>
            detailsOrderSeller(
              {
                lazadaAndTiktokOrderId: returnOrder?.order?.ref_id,
                shoppeOrderId: returnOrder?.ref_return_id,
              },
              returnOrder?.connector_channel_code
            ),
        });
      }

      opts.push({
        label: formatMessage({ defaultMessage: "Xử lý trả hàng" }),
        authKeys: ["refund_order_import_warehouse"],
        condition: !returnOrder?.returnWarehouseImport?.import_type && !params?.is_old_order,
        onClick: () => {
          setIdOrder(returnOrder);
          setOpenModal({ ...openModal, openWarehouse: true });
        },
      });

      if (!isManual) {
        opts.push({
          label: formatMessage({ defaultMessage: "Bổ sung nguyên nhân" }),
          authKeys: ["refund_order_add_note"],
          condition: !params?.is_old_order,
          onClick: () => {
            setOpenModal({
              ...openModal,
              openAddReason: true,
              openMoreReason: false,
              checkOpenModalElse: true,
            });
            setIdOrder(returnOrder);
          },
        });
      }

      const isShopeeOrTiktok = ["shopee", "tiktok"].includes(returnOrder?.connector_channel_code);

      if (isShopeeOrTiktok && !returnOrder?.dispute_status) {
        opts.push({
          label: formatMessage({ defaultMessage: "Cập nhật hạn khiếu nại" }),
          authKeys: ["refund_order_dispute"],
          onClick: () => setShowModalComplaintDeadline(true),
        });
        opts.push({
          label: formatMessage({ defaultMessage: "Đang khiếu nại" }),
          authKeys: ["refund_order_dispute"],
          onClick: () =>
            updateDisputeInfo({
              variables: { return_order_id: returnOrder.id, dispute_status: DISPUTE_IN_PROGRESS },
            }),
        });
        opts.push({
          label: formatMessage({ defaultMessage: "Không khiếu nại" }),
          authKeys: ["refund_order_dispute"],
          onClick: () =>
            updateDisputeInfo({
              variables: { return_order_id: returnOrder.id, dispute_status: DISPUTE_NOT_ALLOWED },
            }),
        });
      }

      if (returnOrder?.dispute_status === DISPUTE_IN_PROGRESS) {
        opts.push({
          label: formatMessage({ defaultMessage: "Khiếu nại thành công" }),
          authKeys: ["refund_order_dispute"],
          onClick: () =>
            updateDisputeInfo({
              variables: { return_order_id: returnOrder.id, dispute_status: DISPUTE_SUCCESS },
            }),
        });
        opts.push({
          label: formatMessage({ defaultMessage: "Khiếu nại thất bại" }),
          authKeys: ["refund_order_dispute"],
          onClick: () => {
            if (setRowState)
              setRowState({
                showModalReason: true,
                modalReasonMode: "set_failed",
                reasonFailOption: null,
              });
          },
        });
      }

      if (returnOrder?.dispute_status === DISPUTE_FAILED && !returnOrder?.dispute_fail_reason) {
        opts.push({
          label: formatMessage({ defaultMessage: "Cập nhật lý do thất bại" }),
          authKeys: ["refund_order_dispute"],
          onClick: () => {
            if (setRowState)
              setRowState({
                showModalReason: true,
                modalReasonMode: "edit_reason",
                reasonFailOption: currentReasonFailOption ?? null,
              });
          },
        });
      }

      return opts;
    }, [
      formatMessage,
      isManual,
      returnOrder,
      params?.is_old_order,
      openModal,
      currentReasonFailOption,
      setRowState,
      setIdOrder,
      setOpenModal,
      updateDisputeInfo,
    ]);

    return (
      <div className="pt-4 pb-1 tw-inline-flex" style={{ position: 'relative', zIndex: 10 }}>
        <DropdownWrapper
          toggle={formatMessage({ defaultMessage: "Chọn" })}
          options={actionOptions}
          drop="down"
          showChevron
        />
        <ModalUpdateComplaintDeadline
          show={showModalComplaintDeadline}
          onHide={() => setShowModalComplaintDeadline(false)}
          data={returnOrder}
          loading={loadingUpdateDispute}
          onConfirm={(unixDeadline) => {
            updateDisputeInfo({
              variables: {
                return_order_id: returnOrder.id,
                dispute_deadline: unixDeadline,
              },
            });
            setShowModalComplaintDeadline(false);
          }}
        />
      </div>
    );
  }
);
