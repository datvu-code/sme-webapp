import { useFormikContext } from "formik";
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { PackStatusName } from "../../../OrderStatusName";
import { useOrderScript } from "../../OrderV2Script";
import { ORDER_V2_KEYS } from "../../scripts";

const SectionStatus = () => {
    const { formatMessage } = useIntl()
    const { values } = useFormikContext();
    const { scripts } = useOrderScript()
    const isView = scripts?.is_view;
    const [isCopied, setIsCopied] = useState(false);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => { setIsCopied(false) }, 1500)
    };

    const { order_status, pack_status } = useMemo(() => {
        let { status, pack_status } = PackStatusName(
            scripts.pack_status,
            scripts.order_status,
            scripts.pack_status == 'pending' && !!scripts.shipment_param_need_load
        )
        return { order_status: status, pack_status };
    }, [scripts.order_status, scripts.pack_status, scripts.shipment_param_need_load])

    const renderStatusColor = useMemo(() => {
        let color = '';
        switch (pack_status) {
            case 'pending':
                color = '#FFA500'
                break;
            case 'waiting_for_packing':
                color = '#FF4500'
                break;
            case 'packing':
                color = '#5e7e1b'
                break;
            case 'packed':
                color = '#35955b'
                break;
            case 'wait_shipping_carrier':
                color = '#171c72'
                break;
            case 'shipped':
                color = '#3699ff'
                break;
            case 'shipping':
                color = '#913f92'
                break;
            case 'completed':
                color = '#03a84e'
                break;
            case 'in_cancel':
                color = '#0a4968'
                break;
            case 'cancelled':
                color = '#808080'
                break;
            default:
                color = '#000'
                break;
        }

        if (!!order_status)
            return (
                <span className='fs-12' style={{
                    color: '#fff',
                    backgroundColor: color,
                    fontWeight: 'bold',
                    padding: '4px 8px',
                    borderRadius: '4px'
                }}>{formatMessage(order_status)}</span>
            )
    }, [order_status, pack_status]);

    return (
        <Card>
            <CardBody>
                {formatMessage({ defaultMessage: "Mã đơn hàng: " })} &nbsp;
                {isView ? (
                    <OverlayTrigger overlay={<Tooltip><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
                        <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(values[ORDER_V2_KEYS.ref_id])}>
                            <strong>{values[ORDER_V2_KEYS.ref_id]}</strong>
                            <span className='ml-2 mr-4'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>
                        </span>
                    </OverlayTrigger>
                ) : (
                    <strong>{values[ORDER_V2_KEYS.ref_id]}</strong>
                )}
                &nbsp;
                {renderStatusColor}
            </CardBody>
        </Card>
    )
}

export default SectionStatus