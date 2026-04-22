import React from "react";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useState } from "react";
import { detailsOrderSeller } from '../../OrderRefundTable/components/InformationLine'
import { useIntl } from "react-intl";
import OverlayComponent from "../../../../../../components/OverlayComponent";
import { ExpandIcon } from "../../../order-v2/Icon";
export default function InformationLine({ store, returnOrder }) {
  const { formatMessage } = useIntl()
  const [isCopied, setIsCopied] = useState(false);
  const [isCopied2, setIsCopied2] = useState(false);
  const [isCopied3, setIsCopied3] = useState(false);
  const [isCopied4, setIsCopied4] = useState(false);
  function MakeIcon(code) {
    return toAbsoluteUrl(`/media/logo_${code}.png`);
  }

  const onCopyToClipBoard = async (text, t = 1) => {
    await navigator.clipboard.writeText(text);
    if (t == 1) setIsCopied(true);
    else if (t == 2) setIsCopied2(true)
    else if (t == 3) setIsCopied3(true)
    else if (t == 4) setIsCopied4(true)
    setTimeout(() => {
      if (t == 1) setIsCopied(false);
      else if (t == 2) setIsCopied2(false)
      else if (t == 3) setIsCopied3(false)
      else if (t == 4) setIsCopied4(false)
    }, 1500);
  };

  return (
    <tr>
      <td colSpan="6" className="p-0">
        <div className="d-flex align-items-center justify-content-between" style={{ background: "#D9D9D9", padding: "8px" }}>
          <div className="d-flex align-items-center justify-content-between" style={{ padding: "8px" }}>
            <div className="d-flex align-items-center">
              <span className="mx-4">
                <img src={MakeIcon(returnOrder?.connector_channel_code)} style={{ width: 20, height: 20, objectFit: "contain" }} alt="" />
                <span className="ml-1">{store?.name}</span>
              </span>
              <span onClick={() => detailsOrderSeller({ lazadaAndTiktokOrderId: returnOrder?.order?.ref_id, shoppeOrderId: returnOrder?.ref_return_id }, returnOrder?.connector_channel_code)} style={{ cursor: "pointer" }}>
                {formatMessage({ defaultMessage: 'Mã trả hàng:' })} {returnOrder?.ref_return_id}
              </span>
              <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                <span onClick={() => onCopyToClipBoard(returnOrder?.ref_return_id)} style={{ cursor: "pointer" }} className="ml-2">
                  <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                </span>
              </OverlayTrigger>

              <span className="ml-4">
                {formatMessage({ defaultMessage: 'Mã vận đơn trả hàng:' })} {returnOrder?.tracking_number || "--"}
              </span>
              {!!returnOrder?.tracking_number && <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied2 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                <span onClick={() => onCopyToClipBoard(returnOrder?.tracking_number, 2)} style={{ cursor: "pointer" }} className="ml-2">
                  <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                </span>
              </OverlayTrigger>}

              <OverlayComponent
                toggle={<ExpandIcon />}
                content={<div>
                  <div>
                    <span >
                      {formatMessage({ defaultMessage: 'Mã đơn hàng:' })} {returnOrder?.order?.ref_id}
                    </span>
                    <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied3 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                      <span onClick={() => onCopyToClipBoard(returnOrder?.order?.ref_id, 3)} style={{ cursor: "pointer" }} className="ml-2">
                        <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                      </span>
                    </OverlayTrigger>
                  </div>
                  <div className="mt-2">
                    <span className="">
                      {formatMessage({ defaultMessage: 'Mã vận đơn:' })} {returnOrder?.logisticsPackages?.[0]?.tracking_number || "--"}
                    </span>
                    {!!returnOrder?.logisticsPackages?.[0]?.tracking_number && <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied4 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                      <span onClick={() => onCopyToClipBoard(returnOrder?.logisticsPackages?.[0]?.tracking_number, 4)} style={{ cursor: "pointer" }} className="ml-2">
                        <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                      </span>
                    </OverlayTrigger>}
                  </div>
                </div>}
                style={{
                  boxShadow: "rgb(137 137 137 / 25%) 0px 4px 12px 6px",
                  padding: 12
                }}
              />
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}