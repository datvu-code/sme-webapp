import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';

const ModalConfirm = memo(({
    show,
    onHide,
    onConfirm
}) => {
    const { formatMessage } = useIntl();

    return (
        <Modal
            show={show?.show}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
        >
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='text-center'>
                    <div className="mb-8" >
                        {show?.isPreAllocated ? formatMessage({ defaultMessage: 'Hệ thống sẽ cộng thêm số lượng cần nhập vào tồn sẵn bán. Bạn có đồng ý tiếp tục tạm ứng?' })
                            : formatMessage({ defaultMessage: 'Hệ thống sẽ trừ đi số lượng cần nhập và không còn cộng vào tồn sẵn bán. Bạn có đồng ý tiếp tục hủy tạm ứng' })
                        }
                    </div>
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
                                {formatMessage({ defaultMessage: 'Hủy' })}
                            </span>
                        </button>
                        <button
                            className={`btn btn-primary font-weight-bold`}
                            style={{ width: 120 }}
                            onClick={onConfirm}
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