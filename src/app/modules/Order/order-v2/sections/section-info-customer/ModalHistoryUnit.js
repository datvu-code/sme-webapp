import { useQuery } from '@apollo/client'
import dayjs from 'dayjs'
import React, { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import PaginationModal from '../../../../../../components/PaginationModal'
import query_crmGetOrdersByUnified from '../../../../../../graphql/query_crmGetOrdersByUnified'
import { formatNumberToCurrency } from '../../../../../../utils'
import { CloseIcon } from '../../Icon'

const ModalHistoryUnit = ({ show, handleClose }) => {
    const { formatMessage } = useIntl()
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10);

    const { loading: _loading, data: dataOrderByCustomer } = useQuery(query_crmGetOrdersByUnified, {
        fetchPolicy: "cache-and-network",
        variables: {
            unified_id: Number(show),
            per_page: Number(limit),
            page,
        }
    });

    const orders = dataOrderByCustomer?.crmGetOrdersByUnified?.data || []
    const total = dataOrderByCustomer?.crmGetOrdersByUnified?.total || 0;

    return <Modal show={!!show} size="lg" centered>
        <Modal.Header className='justify-content-between'>
            <Modal.Title>{formatMessage({ defaultMessage: "Lịch sử mua hàng" })}</Modal.Title>
            <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
        </Modal.Header>
        <Modal.Body className='py-0'>
            <div className='' style={{ height: 400, overflowY: "auto" }}>
                {!_loading && !orders?.length ? <div className='p-4' style={{ textAlign: "center" }}>{formatMessage({ defaultMessage: 'Chưa phát sinh lịch sử mua hàng' })}</div> :
                    orders.map((order, index) => (
                        <div key={index} style={{ borderBottom: '1px solid #ddd', padding: '16px 0' }} className='d-flex align-items-center justify-content-between'>
                            <div>
                                <div>
                                    <strong className=''>{formatMessage({ defaultMessage: "Mã đơn hàng" })}</strong>
                                    <span className='text-primary  ml-2'>{order.ref_id}</span>
                                </div>
                                <div className=' mt-2'>{formatMessage({ defaultMessage: "Tổng tiền" })}: {formatNumberToCurrency(order.total_paid)}đ</div>
                            </div>
                            <div className="text-muted" style={{ marginTop: 4 }}>
                                {dayjs.unix(order.order_at).format("DD/MM/YYYY")} • {dayjs.unix(order.order_at).format("HH:mm")}
                            </div>
                        </div>
                    ))}
            </div>
            <div style={{ boxShadow: "0px -4px 4px #f9f9f9 " }}>
                <PaginationModal
                    page={page}
                    optionPagination={[
                        { label: 10, value: 10 },
                        { label: 25, value: 25 },
                        { label: 50, value: 50 }
                    ]}
                    onSizePage={(limit) => {
                        setPage(1);
                        setLimit(limit);
                    }}
                    onPanigate={(page) => setPage(page)}
                    totalPage={Math.ceil(total / limit)}
                    loading={_loading}
                    limit={limit}
                    totalRecord={total}
                    count={orders.length}
                    isShowEmpty={false} />
            </div>
        </Modal.Body>
        <Modal.Footer style={{ border: "none" }} className=''>
            <button className='btn btn-primary' style={{ width: "160px" }} onClick={handleClose}>{formatMessage({ defaultMessage: "Đóng" })}</button>
        </Modal.Footer>
    </Modal>
}

export default ModalHistoryUnit