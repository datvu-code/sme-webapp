import React, { useState } from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { FormattedMessage, useIntl } from "react-intl";
import {
  renderRefundProcessView,
  renderReturnProcessView,
  // renderRefundProcessView,
} from "../order/section-status";
import dayjs from "dayjs";
import { formatNumberToCurrency } from "../../../../../utils";
import {
  checkHasPermission,
  OPTIONS_SHIPPING_CHOOSEN_BY,
  PAYMENT_METHOD,
  RETURN_STATUS,
  STATUS_COLORS,
  TYPE_RETURN_MONEY_AND_PRODUCT,
} from "../order/order-returned-helper";
import ModalReason from "../ModalReason";
import WarehouseModalDetail from "../../refund-order/ModalReason/WarehouseModalDetail";
import { useQuery } from "@apollo/client";
import WarehouseModal from "../../refund-order/ModalReason/WarehouseModal";
import { useSelector } from "react-redux";
import query_sc_store_sale_type from "../../../../../graphql/query_sc_store_sale_type";

const Detail = ({ detail, refetch }) => {
  const { formatMessage } = useIntl();
  const user = useSelector((state) => state.auth.user);

  const refReturnId = detail?.ref_return_id || "--";
  const status = detail?.status

  //Statistic 1
  const customerName = detail?.customerRecipientAddress?.full_name || "--";
  const customerPhone = detail?.customerRecipientAddress?.phone || "--";
  const customerAddress =
    detail?.customerRecipientAddress?.full_address || "--";
  const refID = detail?.order?.ref_id || "--";

  //Statistic 2
  const refundStatus = detail?.refund_status;

  // Tính tổng tiền hoàn trả khách theo công thức: (1) - (3) + (2)
  const refundTotal = detail?.refund_total || 0; // (1)
  const shippingDiscountSellerFee = detail?.shipping_discount_seller_fee || 0; // (2)
  const paidShippingFee = detail?.shipping_original_fee || 0; // (4)
  const shippingFeeGap = detail?.shipping_fee_gap || 0; // (5)
  const actualInitialShippingFee = paidShippingFee - shippingFeeGap; // (3)
  const totalRefundCustomer = refundTotal - actualInitialShippingFee + shippingDiscountSellerFee; // Tổng tiền hoàn trả khách

  const refundAmount = Number.isFinite(totalRefundCustomer)
    ? formatNumberToCurrency(totalRefundCustomer)
    : "--";
  const paymentMethod =
    detail?.payment_method &&
    PAYMENT_METHOD.find((item) => item.value === detail.payment_method)
      ? PAYMENT_METHOD.find((item) => item.value === detail.payment_method)
          ?.label
      : "--";
  const paymentAt = detail?.payment_at
    ? dayjs.unix(detail?.payment_at).format("HH:mm:ss DD/MM/YYYY")
    : "--";

  //Statistic 3
  const processStatus = detail?.process_status;
  const warehouseStatus =
    detail?.returnWarehouseImport == null ? "Chưa nhập kho" : "Đã nhập kho";
  const shippingChosenBy =
    OPTIONS_SHIPPING_CHOOSEN_BY.find(
      (opt) => opt.value === detail?.shipping_chosen_by
    )?.label || "--";
  const shippingDiscountSellerFeeDisplay = Number.isFinite(shippingDiscountSellerFee)
    ? formatNumberToCurrency(shippingDiscountSellerFee)
    : "--";
  const shippingCarrier = detail?.shipping_carrier || detail?.logisticProvider?.shipping_carrier || "--";

  const handleClickOrdersGenerated = () => {
    window.open(`/orders/${detail?.order?.id}`, "_blank");
  };

  const [openModal, setOpenModal] = useState({
    openWarehouseDetail: false,
    openWarehouse: false,
  });

  const handleClickOpenModalDetail = () => {
    // check quyền
    if (!!detail?.order_id && (detail?.return_type === TYPE_RETURN_MONEY_AND_PRODUCT)
      && [RETURN_STATUS.ACCEPTED, RETURN_STATUS.REFUND_PAID, RETURN_STATUS.PROCESSING].includes(detail?.status)
      && !detail?.returnWarehouseImport) {
      let hasPermission = checkHasPermission(user, ['refund_order_import_warehouse'])
      if (hasPermission)
        setOpenModal({ ...openModal, openWarehouse: true });
    }
    else if (!!detail?.returnWarehouseImport) {
      let hasPermission = checkHasPermission(user, ['refund_order_detail_view'])
      if (hasPermission)
        setOpenModal({ ...openModal, openWarehouseDetail: true });
    }
  };

  const { data: dataStore } = useQuery(query_sc_store_sale_type, {
    variables: { id: detail?.store_id },
    fetchPolicy: "cache-and-network",
    skip: !detail?.store_id,
  });

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "24px",
        }}
      >
        {/* Thông tin người gửi hoàn */}
        <Card className="mb-3">
          <CardBody>
            <div className="d-flex align-items-center justify-content-between my-4">
              <strong
                style={{
                  fontSize: 14,
                  color: "#000",
                }}
              >
                {formatMessage({
                  defaultMessage: "Thông tin người gửi hoàn",
                })}
              </strong>
              <div style={{ minHeight: "34.56px" }}></div>
            </div>

            <div className="row">
              <div className="d-flex flex-column mb-2 col-6">
                <p className="text-secondary-custom my-0">
                  {formatMessage({
                    defaultMessage: "Họ tên",
                  })}
                  :
                </p>
                <p className="line-clamp-single" style={{ marginTop: 0 }}>
                  {customerName}
                </p>
              </div>
              <div className="d-flex flex-column mb-2 col-6">
                <p className="text-secondary-custom my-0">
                  {formatMessage({
                    defaultMessage: "Số điện thoại",
                  })}
                  :
                </p>
                <p className="line-clamp-single" style={{ marginTop: 0 }}>
                  {customerPhone}
                </p>
              </div>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Địa chỉ",
                })}
                :
              </p>
              <p className="line-clamp" style={{ marginTop: 0 }}>
                {customerAddress}
              </p>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Đơn hàng phát sinh",
                })}
                :
              </p>
              <button
                className="text-primary cursor-pointer line-clamp-single"
                style={{
                  backgroundColor: "#fff",
                  border: "none",
                  textAlign: "left",
                  marginTop: 0,
                }}
                onClick={handleClickOrdersGenerated}
              >
                {refID}
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Thông tin hoàn tiền */}
        <Card className="mb-3">
          <CardBody>
            <div className="d-flex align-items-center justify-content-between my-4">
              <strong
                style={{
                  fontSize: 14,
                  color: "#000",
                }}
              >
                {formatMessage({
                  defaultMessage: "Thông tin hoàn tiền",
                })}
              </strong>
              {refundStatus ? (
                <div>{renderRefundProcessView(refundStatus)}</div>
              ) : (
                <div style={{ minHeight: "34.56px" }}></div>
              )}
            </div>

            <div className="row">
              <div className="d-flex flex-column mb-2 col-6">
                <p className="text-secondary-custom my-0">
                  {formatMessage({
                    defaultMessage: "Tổng tiền hoàn trả khách",
                  })}
                  :
                </p>
                <p className="line-clamp-single" style={{ marginTop: 0 }}>
                  {refundAmount}
                  <span>{refundAmount !== "--" ? "đ" : ""}</span>
                </p>
              </div>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Phương thức thanh toán",
                })}
                :
              </p>
              <p className="line-clamp-single" style={{ marginTop: 0 }}>
                {paymentMethod}
              </p>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Thời gian thanh toán",
                })}
                :
              </p>
              <p className="line-clamp-single" style={{ marginTop: 0 }}>
                {paymentAt}
              </p>
            </div>
          </CardBody>
        </Card>

        {/* Thông tin vận chuyển */}

        <Card className="mb-3">
          <CardBody>
            <div className="d-flex align-items-center justify-content-between my-4">
              <strong
                style={{
                  fontSize: 14,
                  color: "#000",
                }}
              >
                {formatMessage({
                  defaultMessage: "Thông tin vận chuyển",
                })}
              </strong>
              {processStatus ? (
                <div>{renderReturnProcessView(processStatus)}</div>
              ) : (
                <div style={{ minHeight: "34.56px" }}></div>
              )}
            </div>

            <div className="row">
              <div className="d-flex flex-column mb-2 col-6">
                <p className="text-secondary-custom my-0">
                  {formatMessage({
                    defaultMessage: "Hình thức vận chuyển",
                  })}
                  :
                </p>
                <p className="line-clamp-single" style={{ marginTop: 0 }}>
                  {shippingChosenBy}
                </p>
              </div>
              <div className="d-flex flex-column mb-2 col-6">
                <p className="text-secondary-custom my-0">
                  {formatMessage({
                    defaultMessage: "Trạng thái trả hàng",
                  })}
                  :
                </p>
                <button
                  className="text-primary line-clamp-single"
                  style={{
                    backgroundColor: "#fff",
                    border: "none",
                    textAlign: "left",
                    marginTop: 0,
                  }}
                  onClick={handleClickOpenModalDetail}
                >
                  {warehouseStatus}
                </button>
              </div>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Phí vận chuyển người bán hỗ trợ",
                })}
                :
              </p>
              <p className="line-clamp-single" style={{ marginTop: 0 }}>
                {shippingDiscountSellerFeeDisplay}
                <span>{shippingDiscountSellerFeeDisplay !== "--" ? "đ" : ""}</span>
              </p>
            </div>

            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({
                  defaultMessage: "Đơn vị vận chuyển",
                })}
                :
              </p>
              <p className="line-clamp-single" style={{ marginTop: 0 }}>{shippingCarrier}</p>
            </div>
          </CardBody>
        </Card>

        {/* Popup Xử lý trả hàng */}
        {openModal.openWarehouseDetail && (
          <ModalReason
            openModal={openModal}
            setOpenModal={setOpenModal}
            title={formatMessage({ defaultMessage: "Xử lý trả hàng" })}
          >
            <WarehouseModalDetail
              openModal={openModal}
              setOpenModal={setOpenModal}
              orderProcess={detail}
              refetch={refetch}
              dataStore={dataStore?.sc_store ? [dataStore?.sc_store] : []}
            />
          </ModalReason>
        )}

        {openModal.openWarehouse && (
          <ModalReason
            openModal={openModal}
            setOpenModal={setOpenModal}
            title={formatMessage({ defaultMessage: "Xử lý trả hàng" })}
          >
            <WarehouseModal
              openModal={openModal}
              setOpenModal={setOpenModal}
              orderProcess={detail}
              refetch={refetch}
              dataStore={dataStore?.sc_store ? [dataStore?.sc_store] : []}
            />
          </ModalReason>
        )}
      </div>
    </div>
  );
};

export default Detail;

const style = {
  borderRadius: "16px",
  padding: "8px 16px",
  fontWeight: 500,
  display: "inline-block",
  minWidth: 90,
  textAlign: "center",
  color: "#fff",
};
// 1. Return Status View
export function renderReturnStatus(status) {
  const statusMap = {
    [RETURN_STATUS.REQUESTED]: (
      <FormattedMessage defaultMessage="Yêu cầu hoàn" />
    ),
    [RETURN_STATUS.JUDGING]: <FormattedMessage defaultMessage="Đang xử lý" />,
    [RETURN_STATUS.ACCEPTED]: <FormattedMessage defaultMessage="Đồng ý hoàn" />,
    [RETURN_STATUS.PROCESSING]: (
      <FormattedMessage defaultMessage="Đang tiến hành hoàn" />
    ),
    [RETURN_STATUS.REFUND_PAID]: (
      <FormattedMessage defaultMessage="Đã hoàn tiền" />
    ),
    [RETURN_STATUS.COMPLETED]: (
      <FormattedMessage defaultMessage="Hoàn thành công" />
    ),
    [RETURN_STATUS.CANCELLED]: (
      <FormattedMessage defaultMessage="Hủy yêu cầu" />
    ),
  };
  const label = statusMap[status] || status;
  const bgColor = STATUS_COLORS[status] || "#f8f9fa";
  return (
    <span
      style={{
        background: bgColor,
        ...style,
      }}
    >
      {label}
    </span>
  );
}
