import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useToasts } from 'react-toast-notifications'
import { formatNumberToCurrency } from '../../../../../../utils'

const ModalQRPayment = ({ show, onHide, originalTransaction }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()

    const handleSaveImage = () => {
        if (originalTransaction?.qr_code) {
            const link = document.createElement('a')
            link.href = originalTransaction.qr_code
            link.download = 'qr-payment.png'
            link.click()
        }
    }

    const handleCopyImage = async () => {
        try {
            if (!originalTransaction?.qr_code) return

            // Kiểm tra hỗ trợ ClipboardItem hay không
            if (typeof ClipboardItem === 'undefined') {
                await navigator.clipboard.writeText(originalTransaction.qr_code)
                addToast(formatMessage({ defaultMessage: 'Đã sao chép đường dẫn mã QR!' }), { appearance: 'success' })
                return
            }

            const blob = await fetch(originalTransaction.qr_code).then(res => res.blob())
            await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
            addToast(formatMessage({ defaultMessage: 'Đã sao chép mã QR!' }), { appearance: 'success' })
        } catch (err) {
            addToast(formatMessage({ defaultMessage: 'Không thể sao chép mã QR.' }), { appearance: 'error' })
        }
    }

    const infoList = [
        { label: formatMessage({ defaultMessage: 'Số tiền' }), value: formatNumberToCurrency(originalTransaction?.amount) },
        // { label: formatMessage({ defaultMessage: 'Nội dung' }), value: originalTransaction?.description || '' },
        { label: formatMessage({ defaultMessage: 'Tên chủ tài khoản' }), value: originalTransaction?.payment_account_name || '' },
        { label: formatMessage({ defaultMessage: 'Số tài khoản' }), value: originalTransaction?.payment_account_number || '' },
        { label: formatMessage({ defaultMessage: 'Ngân hàng' }), value: originalTransaction?.bank_name || '' },
    ]

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            backdrop
            dialogClassName="body-dialog-qr"
            size="sm"
        >
            <Modal.Header
                style={{ borderBottom: '1px solid #dbdbdb', padding: '16px 24px' }}
            >
                <Modal.Title style={{ fontSize: 18, fontWeight: 600 }}>
                    {formatMessage({ defaultMessage: 'Mã QR thanh toán' })}
                </Modal.Title>
                <i
                    className="fas fa-times"
                    onClick={onHide}
                    style={{ cursor: 'pointer', fontSize: 20, color: '#6c757d' }}
                />
            </Modal.Header>

            <Modal.Body>
                <div
                    style={{
                        border: '2px dashed #dbdbdb',
                        borderRadius: 4,
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 12,
                        padding: 16,
                    }}
                >
                    <span style={{ fontSize: '14px' }}>
                        {formatMessage({ defaultMessage: 'Sử dụng' })}{' '}
                        <strong>{formatMessage({ defaultMessage: 'App ngân hàng' })}</strong>{' '}
                        {formatMessage({ defaultMessage: 'để thanh toán' })}
                    </span>

                    <img
                        src={originalTransaction?.qr_code}
                        alt="QR code"
                        style={{ width: 300, height: 300 }}
                    />

                    <div style={{ width: '80%', fontSize: '14px' }}>
                        {infoList.map(({ label, value }, index) => (
                            <div
                                key={index}
                                className="row m-0"
                                style={{
                                    width: '100%',
                                    transform: 'translateX(10%)',
                                }}
                            >
                                <div className="col-6" style={{ textAlign: 'start', padding: 6, fontWeight: 500 }}>
                                    {label}
                                </div>
                                <div className="col-6" style={{ textAlign: 'start', padding: 6 }} >
                                    {value || '--'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Modal.Body>

            <Modal.Footer
                style={{
                    borderTop: '1px solid #dbdbdb',
                    padding: '16px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                }}
            >
                <button
                    type="button"
                    className="btn btn-primary btn-elevate"
                    style={{ width: 120 }}
                    onClick={handleSaveImage}
                >
                    {formatMessage({ defaultMessage: 'Lưu ảnh' })}
                </button>

                <button
                    type="button"
                    className="btn btn-primary btn-elevate"
                    style={{ width: 120 }}
                    onClick={handleCopyImage}
                >
                    {formatMessage({ defaultMessage: 'Sao chép ảnh' })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalQRPayment
