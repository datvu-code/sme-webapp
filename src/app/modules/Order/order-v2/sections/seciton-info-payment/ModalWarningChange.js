import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { PACK_STATUS } from './constant';

const ModalWarningChange = ({ show, onHide, packStatus, orderId }) => {
    const { formatMessage } = useIntl();

    const isPacking = packStatus == PACK_STATUS.PACKING || packStatus == PACK_STATUS.PENDING || packStatus == PACK_STATUS.PACKED || packStatus == PACK_STATUS.DRAFT || packStatus == null || packStatus == undefined;
    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
            dialogClassName="body-dialog-connect"
            size="sm"
        >
            <Modal.Header>
                <Modal.Title style={{ fontSize: '18px', fontWeight: 600 }}>
                    {formatMessage({ defaultMessage: 'Cảnh báo' })}
                </Modal.Title>
                <i
                    className="fas fa-times"
                    onClick={onHide}
                    style={{
                        cursor: 'pointer',
                        fontSize: '16px',
                        color: '#6c757d'
                    }}
                />
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='text-center' style={{ fontSize: '14px', lineHeight: 1.6 }}>
                    {isPacking ? (
                        <div className="mb-8">
                            {formatMessage({ defaultMessage: 'Thông tin thanh toán thay đổi. Tuy nhiên, đơn hàng này đã được đẩy sang ĐVVC. Việc thay đổi tại đây sẽ không tự động cập nhật phí COD đã đẩy sang phía ĐVVC. Để cập nhật và đồng bộ COD, vui lòng chỉnh sửa COD tại màn sửa đơn.' })}
                        </div>
                    ) : (
                        <div className="mb-8">
                            {formatMessage({ defaultMessage: 'Thông tin thanh toán thay đổi. Tuy nhiên, đơn hàng này đã được đẩy sang ĐVVC. Việc thay đổi tại đây không tự động cập nhật phí COD đã đẩy sang phía ĐVVC. Vui lòng liên hệ với Đơn vị vận chuyển để được hỗ trợ điều chỉnh.' })}
                        </div>
                    )}
                </div>
            </Modal.Body>
            <Modal.Footer style={{ borderTop: '1px solid #dbdbdb', padding: '12px 16px', justifyContent: 'flex-end' }}>
                <button
                    className={`btn mr-3 ${!isPacking ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={onHide}
                    style={{ minWidth: '100px' }}
                >
                    {formatMessage({ defaultMessage: 'Đóng' })}
                </button>
                {isPacking ? (
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            onHide();
                            window.open(`/orders/edit/${orderId}`, '_blank');
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Đi tới màn sửa đơn' })}
                    </button>
                ) : null}
            </Modal.Footer>
        </Modal>
    )
}

export default ModalWarningChange