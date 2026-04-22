import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';

const ModalConfirmNotPackageProcessed = memo(({
    show,
    onHide,
    onConfirm,
}) => {
    const { formatMessage } = useIntl();

    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
        >
            <Modal.Header closeButton={true}>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Xác nhận xử lý' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div style={{ textAlign: "center", lineHeight: "64px", fontSize: 16 }}>
                    Xác nhận đơn hàng đã được điều tra và xử lý
                </div>
            </Modal.Body>
            <Modal.Footer className='p-4'>
                <div className="form-group mb-0">
                    <button
                        id="kt_login_signin_submit"
                        className="btn btn-light btn-elevate mr-3"
                        style={{ width: 120 }}
                        onClick={e => {
                            e.preventDefault();
                            onHide();
                        }}
                    >
                        <span className="font-weight-boldest">
                            {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                        </span>
                    </button>
                    <button
                        className={`btn btn-primary font-weight-bold`}
                        style={{ width: 120 }}
                        onClick={onConfirm}
                    >
                        <span className="font-weight-boldest">
                            {formatMessage({ defaultMessage: 'Xác nhận' })}
                        </span>
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
});

export default ModalConfirmNotPackageProcessed;