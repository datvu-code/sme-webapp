import React, { memo, useMemo, useState } from "react";
import queryString from "querystring";
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import HoverImage from "../../../../../../components/HoverImage";
import InfoProduct from "../../../../../../components/InfoProduct";
import { REFUND_STATUS, RETURN_STATUS } from "../../order/order-returned-helper";
import { GiftIcon } from "../../../order-v2/Icon";
import ModalCombo from "../../../../ProductsStore/products-list/dialog/ModalCombo";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import { useMutation } from "@apollo/client";
import mutate_coPrintShipmentReturnOrder from "../../../../../../graphql/mutate_coPrintShipmentReturnOrder";
import SVG from "react-inlinesvg";
import { DropdownWrapper } from "../../../../../../ui/common";

const openFloorProducts = (
  connector_channel_code,
  ref_store_id,
  refProductId,
  ref_variant_id
) => {
  let url = "";
  switch (connector_channel_code) {
    case "shopee":
      if (!ref_store_id || !refProductId) return;
      url = `https://shopee.vn/product/${ref_store_id}/${refProductId}`;
      break;

    case "lazada":
      if (!ref_variant_id || !refProductId) return;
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

export const ManualReturnOrderActionCell = memo(({
  returnOrder,
  onConfirm,
  onApprove,
  onCancel,
  onRefund,
  onPushLogistic,
}) => {
  const { formatMessage } = useIntl();
  const history = useHistory();
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { addToast } = useToasts();
  const [printShipmentReturnOrder, { loading: loadingPrint }] = useMutation(mutate_coPrintShipmentReturnOrder);

  const handlePrintShipment = async () => {
    try {
      const { data } = await printShipmentReturnOrder({
        variables: {
          id: returnOrder?.id,
        },
      });

      if (data?.coPrintShipmentReturnOrder?.success) {
        if (data?.coPrintShipmentReturnOrder?.doc_url) {
          window.open(data?.coPrintShipmentReturnOrder?.doc_url);
        }
      } else {
        addToast(
          data?.coPrintShipmentReturnOrder?.message ||
          formatMessage({ defaultMessage: 'In vận đơn thất bại' }),
          { appearance: 'error' }
        );
      }
    } catch (error) {
      addToast(formatMessage({ defaultMessage: 'In vận đơn thất bại' }), {
        appearance: 'error',
      });
    }
  };

  const dropdownOptions = useMemo(() => {
    const showActionConfirm = returnOrder?.status == RETURN_STATUS.REQUESTED;
    const showActionApprove = returnOrder?.status == RETURN_STATUS.JUDGING;
    const showActionEdit =
      returnOrder?.status == RETURN_STATUS.REQUESTED ||
      returnOrder?.status == RETURN_STATUS.JUDGING ||
      returnOrder?.status == RETURN_STATUS.ACCEPTED ||
      returnOrder?.status == RETURN_STATUS.PROCESSING;
    const showActionCancel =
      returnOrder?.status == RETURN_STATUS.REQUESTED ||
      returnOrder?.status == RETURN_STATUS.JUDGING ||
      returnOrder?.status == RETURN_STATUS.ACCEPTED;
    const showActionRefund =
      returnOrder?.refund_status == REFUND_STATUS.WAITING_REFUND &&
      returnOrder?.status != RETURN_STATUS.CANCELLED;
    const showActionPushLogistic = !!params.has_logistic_provider_error;
    const showActionPrint =
      returnOrder?.status != RETURN_STATUS.REQUESTED &&
      returnOrder?.status != RETURN_STATUS.JUDGING;

    return [
      {
        authKeys: ['order_return_confirm'],
        condition: showActionConfirm,
        label: formatMessage({ defaultMessage: 'Xác nhận đơn' }),
        onClick: () => onConfirm([returnOrder?.id], true),
      },
      {
        authKeys: ['order_return_approve'],
        condition: showActionApprove,
        label: formatMessage({ defaultMessage: 'Duyệt' }),
        onClick: () => onApprove([returnOrder?.id], true),
      },
      {
        authKeys: ['order_return_edit'],
        condition: showActionEdit,
        label: formatMessage({ defaultMessage: 'Sửa đơn hoàn' }),
        onClick: () => {
          history.push(`/orders/edit-return-order/${returnOrder?.id}`);
        },
      },
      {
        authKeys: ['order_return_cancel'],
        condition: showActionCancel,
        label: formatMessage({ defaultMessage: 'Huỷ đơn hoàn' }),
        onClick: () => onCancel([returnOrder?.id], true),
      },
      {
        authKeys: ['order_return_confirm_refund'],
        condition: showActionRefund,
        label: formatMessage({ defaultMessage: 'Xác nhận hoàn tiền' }),
        onClick: () => {
          if (!returnOrder?.order_id) {
            addToast(
              formatMessage({
                defaultMessage:
                  'Không thể xác nhận hoàn tiền khi chưa có đơn hàng phát sinh',
              }),
              { appearance: 'error' }
            );
            return;
          }
          onRefund(returnOrder?.id, returnOrder?.reverse_request_time);
        },
      },
      {
        authKeys: ['order_return_print_shipping_label'],
        condition: showActionPrint,
        label: formatMessage({ defaultMessage: 'In vận đơn' }),
        onClick: handlePrintShipment,
        props: {
          disabled: loadingPrint,
        },
      },
      {
        authKeys: ['order_return_detail'],
        label: formatMessage({ defaultMessage: 'Chi tiết' }),
        onClick: () => {
          history.push(`/orders/detail-return-order/${returnOrder?.id}`);
        },
      },
      {
        authKeys: ['order_return_create_logistic_order'],
        condition: showActionPushLogistic,
        label: formatMessage({ defaultMessage: 'Đẩy đơn qua ĐVVC' }),
        onClick: () => {
          onPushLogistic(
            {
              source_id: returnOrder?.logisticProvider?.source_id,
              source_type: returnOrder?.logisticProvider?.source_type,
            },
            true
          );
        },
      },
    ];
  }, [
    returnOrder,
    params.has_logistic_provider_error,
    loadingPrint,
    formatMessage,
    history,
    addToast,
    onConfirm,
    onApprove,
    onCancel,
    onRefund,
    onPushLogistic,
  ]);

  return (
    <DropdownWrapper
      toggle={formatMessage({ defaultMessage: 'Chọn' })}
      options={dropdownOptions}
      variant="default"
      style={{ width: 'fit-content' }}
    />
  );
});

export const ManualReturnOrderProductCell = memo(({ returnOrder }) => {
  const { formatMessage } = useIntl();
  const [dataCombo, setDataCombo] = useState(null);

  const orderInreturnOrderItems = returnOrder?.returnOrderItems?.map(
    (or) => or?.orderItem
  );
  const returnOrderItems = returnOrder?.returnOrderItems;
  const [showOrHide, setShowOrHide] = useState(false);
  let getThreeProduct = [];
  let allProducts = [];

  if (orderInreturnOrderItems) {
    const length = orderInreturnOrderItems?.length;
    if (length > 3) {
      getThreeProduct = [...orderInreturnOrderItems?.slice(0, 3)];
      allProducts = [...orderInreturnOrderItems];
    }
  }

  const listToRender =
    getThreeProduct?.at(2) && !showOrHide
      ? getThreeProduct
      : getThreeProduct?.at(2) && showOrHide
        ? allProducts
        : orderInreturnOrderItems;

  const renderEmptyStates = () => {
    if (!returnOrder?.order_id) {
      return (
        <div>
          <div className="d-flex justify-content-center">
            <img
              src={toAbsoluteUrl("/media/empty.png")}
              alt="image"
              width={60}
            />
          </div>
          <div className="text-center">
            {formatMessage({
              defaultMessage: "Chưa chọn đơn hàng phát sinh",
            })}
          </div>
        </div>
      );
    }

    if (!orderInreturnOrderItems?.length && !!returnOrder?.order_id) {
      return (
        <div className="text-center">
          {formatMessage({ defaultMessage: "Không có sản phẩm nào" })}
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      {renderEmptyStates()}

      {listToRender?.map((orderItem, index, arr) => {
        const hasMultiple = arr?.length > 1;
        const isFirst = index === 0;
        const isLast = index === arr.length - 1;

        const paddingClasses = hasMultiple
          ? `${isFirst ? 'tw-pt-0' : 'tw-pt-4'} ${isLast ? 'tw-pb-0' : 'tw-pb-4'}`
          : '';

        return (
          <div
            key={index}
            className={`tw-flex tw-items-center tw-justify-between tw-row tw-gap-3 ${paddingClasses}`}
            style={{
              borderBottom: hasMultiple
                ? isLast
                  ? 'none'
                  : "0.5px solid #f0f0f0"
                : "none",
            }}
          >
            <div className="tw-flex tw-items-start tw-justify-start tw-gap-2">
              <div className="tw-w-10 tw-h-10 tw-overflow-hidden tw-rounded-sm tw-flex-shrink-0">
                <HoverImage
                  size={{ width: 320, height: 320 }}
                  defaultSize={{ width: 40, height: 40 }}
                  url={orderItem?.variant_image_handled || orderItem?.variant_image}
                />
              </div>
              <div>
                <div className="d-flex">
                  {!!orderItem?.is_gift && (
                    <span
                      className="text-primary cursor-pointer border-primary px-3 d-flex align-items-center py-1"
                      style={{
                        marginRight: "6px",
                        borderRadius: "40px",
                        backgroundColor: "#FF562933",
                      }}
                    >
                      <GiftIcon />
                    </span>
                  )}
                  {!!orderItem?.is_combo && (
                    <span
                      className="text-primary cursor-pointer border-primary px-3 d-flex align-items-center"
                      style={{
                        width: "fit-content",
                        border: "1px solid",
                        borderRadius: "32px",
                      }}
                      onClick={() => {
                        setDataCombo(orderItem?.combo_items);
                      }}
                    >
                      Combo
                    </span>
                  )}
                </div>
                <InfoProduct
                  short={true}
                  name={orderItem?.product_name}
                  sku={orderItem?.variant_sku}
                  url={() => {
                    openFloorProducts(
                      orderItem?.connector_channel_code,
                      returnOrder?.order?.ref_store_id,
                      orderItem?.ref_product_id,
                      orderItem?.ref_variant_id
                    );
                  }}
                  productOrder={true}
                />
                <div style={{ maxWidth: "250px" }}>
                  {(orderItem?.variant_name || "").localeCompare(
                    orderItem?.product_name || ""
                  ) != 0 && <>{orderItem?.variant_name}</>}
                </div>
              </div>
            </div>
            <div className="tw-text-sm tw-w-6 tw-whitespace-nowrap">
              x{returnOrderItems[index]?.return_quantity}
            </div>
          </div>
        );
      })}

      {getThreeProduct?.at(2) && (
        <div
          style={{ borderBottom: "1px solid #d9d9d9" }}
          className="pt-0 pl-6"
        >
          <a className="d-flex align-items-center">
            <span
              style={{
                height: 1,
                backgroundColor: "rgba(0,0,0,0.15)",
                flex: 1,
              }}
            />
            <span
              onClick={() => setShowOrHide(!showOrHide)}
              className="font-weight-normal mx-4"
              style={{ color: "rgba(0,0,0,0.85)" }}
            >
              {!showOrHide
                ? formatMessage({ defaultMessage: "Xem thêm" })
                : formatMessage({ defaultMessage: "Thu gọn" })}
            </span>
            <span
              style={{
                height: 1,
                backgroundColor: "rgba(0,0,0,0.15)",
                flex: 1,
              }}
            />
          </a>
        </div>
      )}

      {!!dataCombo && (
        <ModalCombo onHide={() => { setDataCombo(null); }} dataCombo={dataCombo} />
      )}
    </div>
  );
});

const ERROR_BANNER_STYLE = {
  padding: '12px 16px',
  color: '#000000',
  background: '#FFF2F0',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  wordBreak: 'break-word',
};

export const ManualReturnOrderCardFooter = memo(({ returnOrder, params }) => {
  const { formatMessage } = useIntl();
  const showAll = !params?.has_logistic_provider_error;
  const showLogisticError =
    !!returnOrder?.logisticProvider?.logistic_provider_error &&
    (showAll || !!params?.has_logistic_provider_error);

  if (!showLogisticError) return null;

  return (
    <>
      {showLogisticError && (
        <div style={ERROR_BANNER_STYLE}>
          <div className='d-flex'>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="8" cy="8" r="7" fill="none" stroke="#FF4D4F" strokeWidth="1.5" />
              <path d="M5 5L11 11M11 5L5 11" stroke="#FF4D4F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ color: '#000000', wordBreak: 'break-word' }} className='ml-4'>
              {formatMessage({ defaultMessage: 'Lỗi' })}: {returnOrder?.logisticProvider?.logistic_provider_error}
            </span>
          </div>
        </div>
      )}
    </>
  );
});

// Legacy default export kept for backward compatibility (no longer used)
const RowTable = memo(() => null);

export default RowTable;