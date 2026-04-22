import { useQuery } from "@apollo/client";
import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import InfoHistory from "./InfoHistory";
import query_detailFinanceOrder from "../../../../../graphql/query_detailFinanceOrder";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { Checkbox } from "../../../../../_metronic/_partials/controls/forms/Checkbox";
import { ORDER_V2_KEYS } from "../scripts";
import { useFormikContext } from "formik";
import dayjs from "dayjs";
import { useOrderScript } from "../OrderV2Script";

const RightBarDetail = () => {
    const { formatMessage } = useIntl()
    const { values } = useFormikContext()
    const [isCopied, setIsCopied] = useState(false);
    const { scripts } = useOrderScript()
    const {
        [ORDER_V2_KEYS.staff]: person_in_charge,
        [ORDER_V2_KEYS.marketing_staff]: marketing_staff,
        [ORDER_V2_KEYS.ship_expired_at]: ship_expired_at,
        [ORDER_V2_KEYS.order_at]: order_at,
        [ORDER_V2_KEYS.utm]: utm,
        [ORDER_V2_KEYS.related_order]: related_order,
        order_id,
        warehouse_bill_code,
        returnOrder,
    } = values

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => { setIsCopied(false) }, 1500)
    };

    const { data: dataDetailFinanceOrder } = useQuery(query_detailFinanceOrder, {
        variables: {
            order_id: Number(order_id),
            object_type: 1
        },
        fetchPolicy: 'cache-and-network',
        skip: !order_id
    });
    const financeCode = dataDetailFinanceOrder?.detailFinanceOrder?.code
    return (
        <div className='col-order-right'>
            <Card className="mb-4">
                <CardBody>
                    <h5 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
                        {formatMessage({ defaultMessage: "Thông tin đơn hàng" })}
                    </h5>
                    <div className='mb-3'>
                        <Checkbox
                            isSelected={values[ORDER_V2_KEYS.is_kol] == 1}
                            onChange={() => {}}
                            title={formatMessage({ defaultMessage: "Đơn sản phẩm gửi KOC, KOL" })}
                            disabled={true}
                            size='checkbox-md'
                        />
                    </div>
                    <div className='d-flex flex-column' style={{ gap: '16px' }}>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Nhân viên bán hàng' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {person_in_charge?.label || '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Nhân viên marketing' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {marketing_staff?.label || '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Ngày phát sinh đơn' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {order_at ? dayjs(order_at).format('DD/MM/YYYY HH:mm:ss') : '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Ngày dự kiến bàn giao ĐVVC' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {ship_expired_at ? dayjs(ship_expired_at).format('DD/MM/YYYY HH:mm:ss') : '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'UTM' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000', wordBreak: 'break-all' }}>
                                {utm || '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Chứng từ bán hàng' })}:
                            </span>
                            {financeCode ? (
                                <span className='text-primary cursor-pointer ml-1' onClick={() => window.open(`/finance/${dataDetailFinanceOrder?.detailFinanceOrder?.id}`, '_blank')}>
                                    {financeCode}
                                </span>
                            ) : (
                                <span className='text-muted'>Không có thông tin</span>
                            )}
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Mã đơn hoàn' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {returnOrder?.ref_return_id || '--'}
                            </span>
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Mã kiện hàng' })}:
                            </span>
                            <OverlayTrigger overlay={<Tooltip><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
                                <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(scripts.system_package_number || '')}>
                                    <span>{scripts.system_package_number || "--"}</span>
                                    <span className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>
                                </span>
                            </OverlayTrigger>
                        </div>

                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Mã phiếu xuất kho' })}:
                            </span>
                            {warehouse_bill_code ? (
                                <OverlayTrigger overlay={<Tooltip><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
                                    <span style={{ cursor: 'pointer', fontSize: '14px', color: '#000' }} onClick={() => onCopyToClipBoard(warehouse_bill_code)}>
                                        {warehouse_bill_code}
                                        <span className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>
                                    </span>
                                </OverlayTrigger>
                            ) : (
                                <span style={{ fontSize: '14px', color: '#000' }}>--</span>
                            )}
                        </div>
                        <div className='d-flex flex-column'>
                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#000', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Mã đơn liên quan' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000' }}>
                                {related_order || '--'}
                            </span>
                        </div>
                    </div>
                </CardBody>
            </Card>

            <InfoHistory />
        </div>
    )
}

export default RightBarDetail