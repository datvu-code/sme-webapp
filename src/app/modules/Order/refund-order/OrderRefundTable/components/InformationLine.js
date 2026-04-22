import React, { useEffect, useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { Checkbox } from "../../../../../../_metronic/_partials/controls";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import { useState, memo } from "react";
import { useIntl } from "react-intl";
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { SOURCE } from "../../../source";

export function detailsOrderSeller(ids, channel) {
  switch (channel) {
    case "lazada":
      return window.open(
        `https://sellercenter.lazada.vn/apps/order/detail?spm=a1zawf.25038512.table_row_0.1.60ad4edf5ei8nN&tradeOrderId=${ids.lazadaAndTiktokOrderId}`,
        "_blank"
      );
    case "shopee":
      return window.open(
        `https://banhang.shopee.vn/portal/sale/returnrefundcancel`,
        "_blank"
      );
    case "tiktok":
      return window.open(
        `https://seller-vn.tiktok.com/order/detail?order_no=${ids.lazadaAndTiktokOrderId}&shop_region=VN`,
        "_blank"
      );
    default:
      return false;
  }
}
//! Dòng chi tiết phía dưới header
const InformationLine = memo(
  ({
    setIdOrder,
    dataStore,
    returnOrder,
    setOpenModal,
    openModal,
    isSelected,
    params,
    setIds,
    showCheckbox = true,
    asCardTitle = false,
  }) => {
    const { formatMessage } = useIntl();
    function MakeIcon(code) {
      const channel = dataStore?.op_connector_channels?.find(
        (cn) => cn?.code == code
      );
      return channel?.logo_asset_url;
    }
    const [isCopied, setIsCopied] = useState(false);
    const onCopyToClipBoard = async (text) => {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 1500);
    };
    function nameStore() {
      const store__id = returnOrder?.store_id;
      return dataStore?.sc_stores?.filter((st) => st.id == store__id);
    }
    function statusNoteWarehouse(import_type) {
      if (import_type == 0) {
        return false;
      }
      if (import_type == 1) {
        return {
          title: formatMessage({ defaultMessage: "không nhập kho" }),
          color: "#f3252e",
        };
      }
      if (import_type == 2) {
        return {
          title: formatMessage({ defaultMessage: "nhập kho 1 phần" }),
          color: "#ffa500",
        };
      }
      if (import_type == 3) {
        return {
          title: formatMessage({ defaultMessage: "nhập kho toàn phần" }),
          color: "#00DB6D",
        };
      }
      return false;
    }

    const renderReturnProcessStatusColor = useMemo(() => {
      let color = "";
      let name = "";
      switch (returnOrder?.process_status) {
        case "returning":
          name = formatMessage({ defaultMessage: "Đang trở về" });
          color = "#135a36";
          break;
        case "returned_logistic":
          name = formatMessage({ defaultMessage: "ĐVVC đã giao-chưa xử lý" });
          color = "#cc4420";
          break;
        case "processed":
          name = formatMessage({ defaultMessage: "Đã xử lý" });
          color = "#0d66c0";
          break;
        case "returned_wh":
          name = formatMessage({ defaultMessage: "Kho đã nhận-chưa xử lý" });
          color = "#171c72";
          break;
        default:
          name = formatMessage({ defaultMessage: "Khác" });
          color = "#000";
          break;
      }
      return (
        <span
          className="fs-12"
          style={{
            color: "#fff",
            backgroundColor: color,
            fontWeight: "bold",
            padding: "4px 8px",
            borderRadius: "4px",
          }}
        >
          {name}
        </span>
      );
    }, [returnOrder]);

    const innerContent = (
      <div className="d-flex align-items-center justify-content-between tw-p-4 tw-pl-0">
        <div className="d-flex align-items-center">
          {!asCardTitle && showCheckbox && (!params?.is_old_order || true) && (
            <Checkbox
                    inputProps={{
                      "aria-label": "checkbox",
                    }}
                    size="checkbox-md"
                    isSelected={isSelected}
                    onChange={(e) => {
                      if (isSelected) {
                        setIds((prev) =>
                          prev.filter((_id) => _id.id != returnOrder.id)
                        );
                      } else {
                        setIds((prev) => prev.concat([returnOrder]));
                      }
                    }}
                  />
                )}
                <span className="tw-mr-4 tw-flex tw-items-center tw-gap-1">
                  <img
                    src={MakeIcon(returnOrder?.connector_channel_code)}
                    style={{ width: 16, height: 16, objectFit: 'contain' }}
                    alt=""
                  />
                  <span className="ml-1">{nameStore()?.[0]?.name}</span>
                </span>
                {returnOrder?.source == SOURCE.PLATFORM && (
                  <div className="d-flex align-items-center tw-gap-1" style={{ cursor: 'pointer', marginLeft: '20px' }} onClick={() => {
                    detailsOrderSeller(
                      {
                        lazadaAndTiktokOrderId: returnOrder?.order.ref_id,
                        shoppeOrderId: returnOrder?.ref_return_id,
                      },
                      returnOrder?.connector_channel_code
                    );
                  }}>
                    <span>{formatMessage({ defaultMessage: "Mã trả hàng" })}:</span>
                    <span className="ml-1" style={{ color: '#FE5629' }}>{returnOrder?.ref_return_id}</span>
                  </div>
                )}

                {returnOrder?.source == SOURCE.MANUAL && (
                  <div className="d-flex align-items-center tw-gap-1" style={{ cursor: 'pointer', marginLeft: '20px' }} onClick={() => {
                    window.open(
                      `/orders/detail-return-order/${returnOrder?.id}`,
                      "_blank"
                    );
                  }}>
                    <span>{formatMessage({ defaultMessage: "Mã trả hàng" })}:</span>
                    <span className="ml-1" style={{ color: '#FE5629' }}>{returnOrder?.ref_return_id}</span>
                  </div>
                )}
                <OverlayTrigger
                  overlay={
                    <Tooltip title="#1234443241434" style={{ color: "red" }}>
                      {isCopied ? `Copied!` : `Copy to clipboard`}
                    </Tooltip>
                  }
                >
                  <span
                    onClick={() =>
                      onCopyToClipBoard(returnOrder?.ref_return_id)
                    }
                    style={{ cursor: "pointer" }}
                    className="ml-2"
                  >
                    <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                  </span>
                </OverlayTrigger>
                {returnOrder?.source == SOURCE.MANUAL && (
                  <div className="ml-4">
                    <OverlayTrigger
                      overlay={
                        <Tooltip
                          title="Đơn hoàn ngoại sàn"
                          style={{ color: "red" }}
                        >
                          <span>
                            {formatMessage({
                              defaultMessage: "Đơn hoàn ngoại sàn",
                            })}
                          </span>
                        </Tooltip>
                      }
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="currentColor"
                        class="text-primary bi bi-hand-index"
                        viewBox="0 0 16 16"
                      >
                        <path d="M6.75 1a.75.75 0 0 1 .75.75V8a.5.5 0 0 0 1 0V5.467l.086-.004c.317-.012.637-.008.816.027.134.027.294.096.448.182.077.042.15.147.15.314V8a.5.5 0 1 0 1 0V6.435l.106-.01c.316-.024.584-.01.708.04.118.046.3.207.486.43.081.096.15.19.2.259V8.5a.5.5 0 0 0 1 0v-1h.342a1 1 0 0 1 .995 1.1l-.271 2.715a2.5 2.5 0 0 1-.317.991l-1.395 2.442a.5.5 0 0 1-.434.252H6.035a.5.5 0 0 1-.416-.223l-1.433-2.15a1.5 1.5 0 0 1-.243-.666l-.345-3.105a.5.5 0 0 1 .399-.546L5 8.11V9a.5.5 0 0 0 1 0V1.75A.75.75 0 0 1 6.75 1M8.5 4.466V1.75a1.75 1.75 0 1 0-3.5 0v5.34l-1.2.24a1.5 1.5 0 0 0-1.196 1.636l.345 3.106a2.5 2.5 0 0 0 .405 1.11l1.433 2.15A1.5 1.5 0 0 0 6.035 16h6.385a1.5 1.5 0 0 0 1.302-.756l1.395-2.441a3.5 3.5 0 0 0 .444-1.389l.271-2.715a2 2 0 0 0-1.99-2.199h-.581a5 5 0 0 0-.195-.248c-.191-.229-.51-.568-.88-.716-.364-.146-.846-.132-1.158-.108l-.132.012a1.26 1.26 0 0 0-.56-.642 2.6 2.6 0 0 0-.738-.288c-.31-.062-.739-.058-1.05-.046zm2.094 2.025" />
                      </svg>
                    </OverlayTrigger>
                  </div>
                )}
                {returnOrder?.returnWarehouseImport && (
                  <>
                    <span className="tw-mx-4">
                      <span
                        className="fs-12"
                        style={{
                          background: statusNoteWarehouse(
                            returnOrder?.returnWarehouseImport.import_type
                          ).color,
                          color: "#fff",
                          fontWeight: "bold",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {
                          statusNoteWarehouse(
                            returnOrder?.returnWarehouseImport.import_type
                          ).title
                        }
                      </span>
                    </span>
                    <AuthorizationWrapper keys={["refund_order_detail_view"]}>
                      <span
                        className="text-primary cursor-pointer"
                        onClick={() => {
                          setIdOrder(returnOrder);
                          setOpenModal({
                            ...openModal,
                            openWarehouseDetail: true,
                          });
                        }}
                      >
                        {formatMessage({ defaultMessage: "Chi tiết" })}
                      </span>
                    </AuthorizationWrapper>
                  </>
                )}
              </div>
              <div className="d-flex align-items-center">
                <span className="mr-4 fs-14 tw-flex tw-items-center" style={{ fontSize: '14px', color: '#000000', fontWeight: 400 }}>
                  {returnOrder?.source != SOURCE.MANUAL &&
                    // (returnOrder?.status == "REFUND_PAID" || returnOrder?.status == "ACCEPTED") &&
                    (returnOrder?.sme_reason_text ||
                      returnOrder?.sme_reason_type) ? (
                    <OverlayTrigger
                      overlay={
                        <Tooltip
                          title="#1234443241434"
                          style={{ color: "red" }}
                        >
                          <span>
                            {formatMessage({
                              defaultMessage: "Bổ sung nguyên nhân",
                            })}
                          </span>
                        </Tooltip>
                      }
                    >
                      <img
                        onClick={() => {
                          setOpenModal({
                            ...openModal,
                            openMoreReason: !openModal.openMoreReason,
                          });
                          setIdOrder(returnOrder);
                        }}
                        src={toAbsoluteUrl("/media/incognito.png")}
                        alt=""
                        style={{
                          cursor: "pointer",
                          width: "16.88px",
                          height: "18px",
                          marginRight: "12px",
                          verticalAlign: "middle",
                        }}
                      />
                    </OverlayTrigger>
                  ) : null}
                  <span className="d-inline-flex align-items-center">
                    {formatMessage({ defaultMessage: "Nguyên nhân trả hàng: " })}
                    <a
                      onClick={() => {
                        setOpenModal({
                          ...openModal,
                          openReasonReturn: !openModal.openReasonReturn,
                        });
                        setIdOrder(returnOrder);
                      }}
                      style={{
                        fontSize: "14px",
                        color: "#FE5629",
                        fontWeight: 400,
                        marginLeft: "4px",
                      }}
                    >
                      {formatMessage({ defaultMessage: "Chi tiết" })}
                    </a>
                  </span>
                </span>
                {!!returnOrder?.process_status &&
                  renderReturnProcessStatusColor}
              </div>
            </div>
    );

    if (asCardTitle) return innerContent;
    return (
      <>
        <tr>
          <td colSpan="7" className="p-0">
            {innerContent}
          </td>
        </tr>
      </>
    );
  }
);

export default InformationLine;
