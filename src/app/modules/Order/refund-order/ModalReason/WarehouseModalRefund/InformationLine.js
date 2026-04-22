import React, { useMemo } from "react";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useState } from "react";
import { detailsOrderSeller } from '../../OrderRefundTable/components/InformationLine'
import { useIntl } from "react-intl";
import ModalVariantDialog2 from "./ModalVariantDialog2";
import AddIcon from "./AddIcon";
export default function InformationLine({ dataStore, returnOrder, setGetProductVariant, lengthReturnItem, getProductVariant }) {
  const { formatMessage } = useIntl()
  const [isCopied, setIsCopied] = useState(false);
  const [isCopied2, setIsCopied2] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  function MakeIcon(code) {
    return toAbsoluteUrl(`/media/logo_${code}.png`);
  }
  const store = useMemo(() => {
    return dataStore?.find((st) => st?.id == returnOrder?.store_id);
  }, [dataStore, returnOrder])

  const onCopyToClipBoard = async (text, t = 1) => {
    await navigator.clipboard.writeText(text);
    if (t == 1) setIsCopied(true);
    else setIsCopied2(true)
    setTimeout(() => {
      if (t == 1) setIsCopied(false);
      else setIsCopied2(false)
    }, 1500);
  };
  return (
    <tr style={{ background: "#D9D9D9" }}>
      <td colSpan="5" className="p-0">
        <div className="d-flex align-items-center justify-content-between" style={{ padding: "8px" }}>
          <div className="d-flex align-items-center">
            <span className="mx-4">
              <img src={MakeIcon(returnOrder?.connector_channel_code)} style={{ width: 20, height: 20, objectFit: "contain" }} alt="" />
              <span className="ml-1">{store?.name}</span>
            </span>
            <span onClick={() => detailsOrderSeller({ lazadaAndTiktokOrderId: returnOrder?.order.ref_id, shoppeOrderId: returnOrder?.ref_return_id }, returnOrder?.connector_channel_code)} style={{ cursor: "pointer" }}>
              {formatMessage({ defaultMessage: 'Mã trả hàng:' })} {returnOrder?.ref_return_id}
            </span>
            <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
              <span onClick={() => onCopyToClipBoard(returnOrder?.ref_return_id)} style={{ cursor: "pointer" }} className="ml-2">
                <i style={{ fontSize: 12 }} className="far fa-copy"></i>
              </span>
            </OverlayTrigger>

            <span className="ml-4">
              {formatMessage({ defaultMessage: 'Mã đơn hàng:' })} {returnOrder?.order?.ref_id}
            </span>
            <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied2 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
              <span onClick={() => onCopyToClipBoard(returnOrder?.order?.ref_id, 2)} style={{ cursor: "pointer" }} className="ml-2">
                <i style={{ fontSize: 12 }} className="far fa-copy"></i>
              </span>
            </OverlayTrigger>
          </div>
        </div>
      </td>
      <td>
        <div className="d-flex align-items-center justify-content-center" style={{ padding: "8px" }}>
          <OverlayTrigger overlay={<Tooltip title="#1234443241434">{formatMessage({ defaultMessage: "Thêm hàng hoá" })}</Tooltip>}>
            <AddIcon onClick={() => { setShowConnectModal(true) }} />
          </OverlayTrigger>
        </div>
      </td>

      <ModalVariantDialog2
        show={showConnectModal}
        onHide={() => { setShowConnectModal(false) }}
        onConfirm={(selected) => {
          setGetProductVariant((prev) => {
            let _prev = prev?.filter(__ => !__?.add);
            return [..._prev, ...selected.map((_item, idx) => ({
              keyVariant: idx + lengthReturnItem,
              _item,
              add: true,
            }))]
          })
        }}
        added={getProductVariant?.filter(p => !!p?.add)}
      />
    </tr>
  );
}