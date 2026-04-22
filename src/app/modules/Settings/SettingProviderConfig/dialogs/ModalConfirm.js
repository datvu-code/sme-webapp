import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';

const ModalConfirm = memo(({
    show,
    onHide,
    onSubmit,
}) => {
    const { formatMessage } = useIntl();
    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-md"
            dialogClassName={"body-dialog-scheduled-frame"}
            centered
            onHide={onHide}
            backdrop={true}
        >
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='text-center'>
                    <div className="mb-10" >
                        {formatMessage({defaultMessage: 'Hệ thống sẽ cập nhật lại luồng xuất hóa đơn lên Hệ thống xuất hóa đơn theo cấu hình mới bạn vừa cập nhật. Bạn có đồng ý tiếp tục cập nhật cấu hình mới?'})}
                    </div>
                    <div className="form-group mb-0">
                        <button
                            id="kt_login_signin_submit"
                            className="btn btn-light btn-elevate mr-3"
                            style={{ width: 100 }}
                            onClick={onHide}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Hủy' })}
                            </span>
                        </button>
                        <button
                            className={`btn btn-primary font-weight-bold`}
                            style={{ width: 120 }}
                            onClick={onSubmit}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Đồng ý' })}
                            </span>
                        </button>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    )
});

export default ModalConfirm;