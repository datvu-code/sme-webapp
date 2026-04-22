import { useFormikContext } from 'formik'
import React from 'react'
import { FormattedMessage, useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { REFUND_STATUS, PROCESS_STATUS, RETURN_STATUS, STATUS_COLORS } from '../order-returned-helper'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'

const SectionStatus = () => {
    const { formatMessage } = useIntl()
    const { values } = useFormikContext()
    return (
        <Card>
            <CardBody>
                <div className='d-flex align-items-center justify-content-between'>
                    <span>
                        {formatMessage({ defaultMessage: "Mã đơn hoàn trả:" })} &nbsp;
                        <strong>
                            {values[ORDER_RETURNED_SCRIPT.ref_return_id]}
                        </strong>
                    </span>
                    <div className='d-flex align-items-center'>
                        {!!values?.status && <div style={{ marginRight: 40, textAlign: 'center' }}>
                            {formatMessage({ defaultMessage: "Trạng thái hoàn hàng" })} &nbsp;
                            <div className='text-center mt-3'>
                                {renderReturnStatusView(values?.status)}
                            </div>
                        </div>}
                        {!!values?.refund_status && <div style={{ marginRight: 40, textAlign: 'center' }}>
                            {formatMessage({ defaultMessage: "Trạng thái hoàn tiền" })} &nbsp;
                            <div className='text-center mt-3'>
                                {renderRefundProcessView(values?.refund_status)}
                            </div>
                        </div>}
                        {!!values?.process_status && <div style={{ textAlign: 'center' }}>
                            {formatMessage({ defaultMessage: "Trạng thái trở về" })} &nbsp;
                            <div className='text-center mt-3'>
                                {renderReturnProcessView(values?.process_status)}
                            </div>
                        </div>}
                    </div>
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionStatus


const style = {
    borderRadius: 4,
    padding: '8px 16px',
    fontWeight: 500,
    display: 'inline-block',
    minWidth: 90,
    textAlign: 'center',
    color: '#fff',
}
// 1. Return Status View
export function renderReturnStatusView(status) {
    const statusMap = {
        [RETURN_STATUS.REQUESTED]: <FormattedMessage defaultMessage="Yêu cầu hoàn" />,
        [RETURN_STATUS.JUDGING]: <FormattedMessage defaultMessage="Đang xử lý" />,
        [RETURN_STATUS.ACCEPTED]: <FormattedMessage defaultMessage="Đồng ý hoàn" />,
        [RETURN_STATUS.PROCESSING]: <FormattedMessage defaultMessage="Đang tiến hành hoàn" />,
        [RETURN_STATUS.REFUND_PAID]: <FormattedMessage defaultMessage="Đã hoàn tiền" />,
        [RETURN_STATUS.COMPLETED]: <FormattedMessage defaultMessage="Hoàn thành công" />,
        [RETURN_STATUS.CANCELLED]: <FormattedMessage defaultMessage="Hủy yêu cầu" />,
    };
    const label = statusMap[status] || status;
    const bgColor = STATUS_COLORS[status] || '#f8f9fa';
    return (
        <span style={{
            background: bgColor,
            ...style
        }}>
            {label}
        </span>
    );
}

// 2. Return Process View
export function renderReturnProcessView(process) {
    const processMap = {
        [PROCESS_STATUS.returning]: <FormattedMessage defaultMessage="Đang trở về" />,
        [PROCESS_STATUS.returned_logistic]: <FormattedMessage defaultMessage="ĐVVC đã giao - chưa xử lý" />,
        [PROCESS_STATUS.processed]: <FormattedMessage defaultMessage="Đã xử lý" />,
        [PROCESS_STATUS.returned_wh]: <FormattedMessage defaultMessage="Kho đã nhận-chưa xử lý" />,
    };
    const label = processMap[process] || process;
    const bgColor = STATUS_COLORS[process] || '#f8f9fa';
    return (
        <span style={{
            background: bgColor,
            ...style
        }}>
            {label}
        </span>
    );
}

// 3. Refund Process View
export function renderRefundProcessView(refundProcess) {
    const refundMap = {
        [REFUND_STATUS.WAITING_REFUND]: <FormattedMessage defaultMessage="Chưa hoàn tiền" />,
        [REFUND_STATUS.REFUND_PAID]: <FormattedMessage defaultMessage="Đã hoàn tiền" />,
    };
    const label = refundMap[refundProcess] || refundProcess;
    const bgColor = STATUS_COLORS[refundProcess] || '#f8f9fa';
    return (
        <span style={{
            background: bgColor,
            ...style
        }}>
            {label}
        </span>
    );
}
