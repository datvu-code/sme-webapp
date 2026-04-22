import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';

const ModalConfirmPreparingPackage = memo(({
    show,
    onHide,
    onConfirm,
    title,
    titleSuccess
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
            <Modal.Header className='px-4 py-2'>
                <h5>
                    {title}
                </h5>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div>
                    Chú ý phương thức giao hàng: Hình thức giao hàng cho đơn vị vận chuyển thì hệ thống sẽ lấy theo hình thức được cài đặt mặc định trên kênh người bán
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
                            Xác nhận
                        </span>
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
});

export default ModalConfirmPreparingPackage;