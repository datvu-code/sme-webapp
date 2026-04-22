import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'

export const ChangeOrderAlert = ({ isAlert, showAlert, callbackCanceled, callbackConfirmed }) => {
    const { formatMessage } = useIntl()

    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                !!callbackCanceled && callbackCanceled()
                showAlert(null)
            }}
        >
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Việc thay đổi đơn hàng phát sinh sẽ cập nhật lại thông tin sản phẩm và số tiền hoàn. Bạn có chắc chắn muốn tiếp tục?' })}
                </div>
                <div>
                    <button
                        className="btn btn-secondary mr-4"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackCanceled && callbackCanceled()
                            showAlert(null)
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn btn-primary"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackConfirmed && callbackConfirmed()
                            showAlert(null);
                        }}
                    >
                        {formatMessage({ defaultMessage: "Tiếp tục" })}
                    </button>
                </div>
            </Modal.Body>
        </Modal>
    )
}

export const ChangeReturnTypeAlert = ({ isAlert, showAlert, callbackCanceled, callbackConfirmed }) => {
    const { formatMessage } = useIntl()

    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                !!callbackCanceled && callbackCanceled()
                showAlert(null)
            }}
        >
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Việc chuyển đổi sẽ làm thay đổi số tiền và số lượng sản phẩm hoàn. Bạn có chắc chắn muốn tiếp tục?' })}
                </div>
                <div>
                    <button
                        className="btn btn-secondary mr-4"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackCanceled && callbackCanceled()
                            showAlert(null)
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn btn-primary"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackConfirmed && callbackConfirmed()
                            showAlert(null);
                        }}
                    >
                        {formatMessage({ defaultMessage: "Tiếp tục" })}
                    </button>
                </div>
            </Modal.Body>
        </Modal>
    )
}