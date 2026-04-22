import React, { memo, useMemo, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { SOURCE } from "../../../source";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";

const InformationLine = memo(
  ({
    order,
    op_connector_channels = [],
    sc_stores = [],
    params,
    setDataOrderDetail,
    setDataCancellationReason,
    setStateUpsertReason,
    asCardTitle = false,
  }) => {
    const { formatMessage } = useIntl();
    const [isCopied, setIsCopied] = useState(false);

    const onCopyToClipBoard = async (text) => {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1500);
    };

    const _store = sc_stores?.find((st) => st?.id == order?.store_id) || {};
    const _channel = op_connector_channels?.find((c) => c?.code == order?.connector_channel_code) || {};

    const isShowDetailReason =
      order?.sme_cancel_reason_note ||
      order?.sme_cancel_reason_type ||
      order?.sme_cancel_order_video_url ||
      order?.sme_cancel_order_additional_videos;

    const statusNoteWarehouse = useMemo(() => {
      let color = "";
      let name = "";
      switch (order?.returnWarehouseImport?.import_type) {
        case 1:
          name = formatMessage({ defaultMessage: "Không nhập kho" });
          color = "#f3252e";
          break;
        case 2:
          name = formatMessage({ defaultMessage: "Nhập kho 1 phần" });
          color = "#ffa500";
          break;
        case 3:
          name = formatMessage({ defaultMessage: "Nhập kho toàn bộ " });
          color = "#00DB6D";
          break;
        default:
          return null;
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
    }, [order?.returnWarehouseImport?.import_type, formatMessage]);

    const renderReturnProcessStatusColor = useMemo(() => {
      let color = "";
      let name = "";
      switch (order?.return_process_status) {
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
    }, [order?.return_process_status, formatMessage]);

    const innerContent = (
      <div className="d-flex align-items-center justify-content-between tw-p-4 tw-pl-0">
        <div className="d-flex align-items-center">
          <span className="tw-mr-4 tw-flex tw-items-center tw-gap-1">
            <img
              src={_channel?.logo_asset_url}
              style={{ width: 16, height: 16, objectFit: "contain" }}
              alt=""
            />
            <span className="ml-1">{_store?.name}</span>
          </span>
          <div
            className="d-flex align-items-center tw-gap-1"
            style={{ cursor: "pointer", marginLeft: "20px" }}
            onClick={() => window.open(`/orders/${order?.id}`, "_blank")}
          >
            <span>{formatMessage({ defaultMessage: "Mã đơn hàng" })}:</span>
            <span className="ml-1" style={{ color: "#FE5629" }}>
              {order?.ref_id}
            </span>
          </div>
          <OverlayTrigger
            overlay={
              <Tooltip>
                <span>{isCopied ? "Copied!" : "Copy to clipboard"}</span>
              </Tooltip>
            }
          >
            <span
              style={{ cursor: "pointer" }}
              onClick={() => onCopyToClipBoard(order?.ref_id)}
              className="ml-2"
            >
              <i style={{ fontSize: 12 }} className="far fa-copy" />
            </span>
          </OverlayTrigger>
          {order?.source == SOURCE.MANUAL && (
            <div className="ml-4">
              <OverlayTrigger
                overlay={
                  <Tooltip>
                    <span>{formatMessage({ defaultMessage: "Đơn thủ công" })}</span>
                  </Tooltip>
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-primary bi bi-hand-index" viewBox="0 0 16 16"><path d="M6.75 1a.75.75 0 0 1 .75.75V8a.5.5 0 0 0 1 0V5.467l.086-.004c.317-.012.637-.008.816.027.134.027.294.096.448.182.077.042.15.147.15.314V8a.5.5 0 1 0 1 0V6.435l.106-.01c.316-.024.584-.01.708.04.118.046.3.207.486.43.081.096.15.19.2.259V8.5a.5.5 0 0 0 1 0v-1h.342a1 1 0 0 1 .995 1.1l-.271 2.715a2.5 2.5 0 0 1-.317.991l-1.395 2.442a.5.5 0 0 1-.434.252H6.035a.5.5 0 0 1-.416-.223l-1.433-2.15a1.5 1.5 0 0 1-.243-.666l-.345-3.105a.5.5 0 0 1 .399-.546L5 8.11V9a.5.5 0 0 0 1 0V1.75A.75.75 0 0 1 6.75 1M8.5 4.466V1.75a1.75 1.75 0 1 0-3.5 0v5.34l-1.2.24a1.5 1.5 0 0 0-1.196 1.636l.345 3.106a2.5 2.5 0 0 0 .405 1.11l1.433 2.15A1.5 1.5 0 0 0 6.035 16h6.385a1.5 1.5 0 0 0 1.302-.756l1.395-2.441a3.5 3.5 0 0 0 .444-1.389l.271-2.715a2 2 0 0 0-1.99-2.199h-.581a5 5 0 0 0-.195-.248c-.191-.229-.51-.568-.88-.716-.364-.146-.846-.132-1.158-.108l-.132.012a1.26 1.26 0 0 0-.56-.642 2.6 2.6 0 0 0-.738-.288c-.31-.062-.739-.058-1.05-.046zm2.094 2.025"></path></svg>
              </OverlayTrigger>
            </div>
          )}
          {order?.returnWarehouseImport && (
            <>
              <span className="tw-mx-4">
                {statusNoteWarehouse}
              </span>
              <AuthorizationWrapper keys={["refund_order_detail_view"]}>
                <span
                  className="text-primary cursor-pointer"
                  onClick={() => setDataOrderDetail?.(order)}
                >
                  {formatMessage({ defaultMessage: "Chi tiết" })}
                </span>
              </AuthorizationWrapper>
            </>
          )}
        </div>
        <div className="d-flex align-items-center">
          <span className="mr-4 fs-14" style={{ fontSize: "14px", color: "#000000", fontWeight: 400 }}>
            {isShowDetailReason && setStateUpsertReason && (
              <OverlayTrigger
                overlay={
                  <Tooltip>
                    <span>{formatMessage({ defaultMessage: "Bổ sung nguyên nhân" })}</span>
                  </Tooltip>
                }
              >
                <img
                  alt=""
                  role="button"
                  src={toAbsoluteUrl("/media/incognito.png")}
                  style={{
                    cursor: "pointer",
                    width: "16.88px",
                    height: "18px",
                    marginRight: "8px",
                  }}
                  onClick={() =>
                    setStateUpsertReason({
                      type: "detail",
                      data: order,
                    })
                  }
                />
              </OverlayTrigger>
            )}
            {formatMessage({ defaultMessage: "Nguyên nhân huỷ" })}:{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (setDataCancellationReason) {
                  setDataCancellationReason({
                    cancel_by: order?.cancel_by,
                    cancel_reason: order?.cancel_reason,
                  });
                }
              }}
              style={{ fontSize: "14px", color: "#FE5629", fontWeight: 400 }}
            >
              {formatMessage({ defaultMessage: "Chi tiết" })}
            </a>
          </span>
          {renderReturnProcessStatusColor}
        </div>
      </div>
    );

    if (asCardTitle) return innerContent;
    return innerContent;
  }
);

export default InformationLine;
