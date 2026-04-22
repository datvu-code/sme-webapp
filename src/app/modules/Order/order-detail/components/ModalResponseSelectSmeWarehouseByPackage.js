import React from 'react'
import Modal from 'react-bootstrap/Modal';
import { useHistory } from 'react-router-dom'
import { useIntl } from 'react-intl';

const ModalResponseSelectSmeWarehouseByPackage = ({ message }) => {
    const history = useHistory();
    const { formatMessage } = useIntl()
    return (
        <Modal
            show={!!message}
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            size='lg'
            dialogClassName='max-w-450px w-h-450px'
        >
            <Modal.Header style={{ fontSize: "20px", padding: "14px", fontWeight: 500 }}>
                {formatMessage({ defaultMessage: "Điều phối đơn" })}
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='' style={{ fontSize: "16px", padding: "28px 14px" }}>
                    {message}
                </div>
            </Modal.Body>
            <Modal.Footer style={{ padding: "22px 12px 12px" }}>
                <button
                    onClick={() => {
                        history.push(`/orders/list`);
                    }} className="btn btn-primary">
                    {formatMessage({ defaultMessage: "Chuyển tới Danh sách đơn hàng" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalResponseSelectSmeWarehouseByPackage