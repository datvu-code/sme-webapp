import React, { memo, useMemo, useState } from "react";
import { detailsOrderSeller } from "./InformationLine";
import InfoProduct from "../../../../../../components/InfoProduct";
import HoverImage from "../../../../../../components/HoverImage";
import { useIntl } from 'react-intl';
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { DropdownWrapper } from "../../../../../../ui/common";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";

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

export const ReturnOrderActionCell = memo(({ returnOrder, openModal, setOpenModal, setIdOrder }) => {
  const { formatMessage } = useIntl();

  const renderAction = useMemo(() => {
    const dropdownOptions = [
      {
        label: formatMessage({ defaultMessage: 'Chi tiết trên sàn' }),
        className: "mb-1 d-flex",
        onClick: () =>
          detailsOrderSeller(
            {
              lazadaAndTiktokOrderId: returnOrder?.order.ref_id,
              shoppeOrderId: returnOrder?.ref_return_id,
            },
            returnOrder?.connector_channel_code
          ),
      },
      {
        label: formatMessage({ defaultMessage: 'Bổ sung nguyên nhân' }),
        className: "mb-1 d-flex",
        condition:
          (returnOrder?.status == "REFUND_PAID" ||
            returnOrder?.status == "ACCEPTED") &&
          (!returnOrder?.sme_reason_text && !returnOrder?.sme_reason_type),
        onClick: () => {
          setOpenModal({
            ...openModal,
            openAddReason: true,
            openMoreReason: false,
            checkOpenModalElse: true,
          });
          setIdOrder(returnOrder);
        },
        render: (option) => (
          <AuthorizationWrapper keys={['order_return_list_add_note']}>
            <span>{option.label}</span>
          </AuthorizationWrapper>
        ),
      },
    ];

    return (
      <DropdownWrapper
        toggle={formatMessage({ defaultMessage: 'Chọn' })}
        options={dropdownOptions}
        variant="default"
      />
    );
  }, [returnOrder, formatMessage, openModal, setOpenModal, setIdOrder]);

  return renderAction;
});

export const ReturnOrderProductCell = memo(({ returnOrder }) => {
  const { formatMessage } = useIntl();

  const orderInreturnOrderItems = returnOrder?.returnOrderItems.map((or) => or?.orderItem);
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
    getThreeProduct.at(2) && !showOrHide
      ? getThreeProduct
      : getThreeProduct.at(2) && showOrHide
        ? allProducts
        : orderInreturnOrderItems;

  return (
    <div>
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
                <HoverImage size={{ width: 320, height: 320 }} defaultSize={{ width: 40, height: 40 }} url={orderItem?.variant_image} />
              </div>
              <div>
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
            <div className="tw-text-sm tw-w-6 tw-whitespace-nowrap" style={{}}>x{returnOrderItems[index]?.return_quantity}</div>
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
                ? formatMessage({ defaultMessage: 'Xem thêm' })
                : formatMessage({ defaultMessage: 'Thu gọn' })}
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
    </div>
  );
});

const ERROR_BANNER_STYLE = {
  padding: '7px',
  color: '#F80D0D',
  background: 'rgba(254, 86, 41, 0.31)',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  wordBreak: 'break-word',
};

export const ReturnOrderCardFooter = memo(({ returnOrder }) => {
  const { formatMessage } = useIntl();
  const showError = !!returnOrder?.error_message;
  if (!showError) return null;

  return (
    <div style={ERROR_BANNER_STYLE}>
      <div className='d-flex'>
        <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
        <span className='ml-4'>{formatMessage({ defaultMessage: 'Lỗi' })}: {returnOrder?.error_message}</span>
      </div>
    </div>
  );
});

// Legacy default export kept for backward compatibility (no longer used)
const RowTable = memo(() => null);

export default RowTable;