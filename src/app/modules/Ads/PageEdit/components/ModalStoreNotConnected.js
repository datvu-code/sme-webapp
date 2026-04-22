import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';

const ModalStoreNotConnected = memo(({
    show,
    onHide,
}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();

    const handleConnectStore = () => {
        onHide();
        history.push('/setting/channels');
    };

    return (
        <Modal
            show={show}
            aria-labelledby="modal-store-not-connected"
            centered
            onHide={onHide}
            backdrop={true}
        >
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='text-center'>
                    <div className="mb-10" style={{ fontSize: '14px', color: '#181C32' }}>
                        {formatMessage({ 
                            defaultMessage: 'Gian hàng chưa kết nối với UpS. Vui lòng kết nối gian hàng để lựa chọn sản phẩm.' 
                        })}
                    </div>
                    <div className="form-group mb-0">
                        <button
                            className="btn btn-light btn-elevate mr-3"
                            style={{ width: 140 }}
                            onClick={onHide}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Hủy' })}
                            </span>
                        </button>
                        <button
                            className="btn btn-primary font-weight-bold"
                            style={{ width: 160 }}
                            onClick={handleConnectStore}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Kết nối gian hàng' })}
                            </span>
                        </button>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    );
});

export default ModalStoreNotConnected;

