import React from 'react'
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';

export const ConfirmDeleteModal = ({ handleSubmit, show, onHide }) => {
    const { formatMessage } = useIntl();

    return (
        <Modal
            onHide={onHide}
            show={show}
            aria-labelledby="example-modal-sizes-title-lg"
            centered
        >
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xoá cấu hình phí vận chuyển này không?" })}
                </div>
                <div>
                    <button onClick={onHide} className="btn btn-secondary mr-4" style={{ width: 150 }}>
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="btn btn-primary"
                        style={{ width: 150 }}
                    >
                        {formatMessage({ defaultMessage: "Đồng ý" })}
                    </button>
                </div>
            </Modal.Body>
        </Modal>
    );
};