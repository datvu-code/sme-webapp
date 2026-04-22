import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import Select from 'react-select'
import { REASON_DISPUTE_FAIL_DETAIL } from '../../utils/contants'

const ModalReason = ({ show, onHide, reasonFailOption, setReasonFailOption, onConfirm }) => {
    const { formatMessage } = useIntl()

    const handleConfirm = () => {
        if (reasonFailOption?.value) {
            if (onConfirm) onConfirm(reasonFailOption);
            onHide();
        }
    }

    return (
        <Modal
            show={show}
            onHide={onHide}
            backdrop={true}
            dialogClassName={'body-dialog-connect'}
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>{formatMessage({ defaultMessage: 'Chọn lý do khiếu nại thất bại' })}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Select
                    placeholder={formatMessage({ defaultMessage: 'Chọn lý do' })}
                    options={REASON_DISPUTE_FAIL_DETAIL}
                    value={reasonFailOption}
                    onChange={(option) => setReasonFailOption(option ?? null)}
                    isClearable
                    className="flex-grow-1"
                    styles={{
                        control: (base) => ({ ...base, minHeight: 32 }),
                        valueContainer: (base) => ({ ...base, padding: '0 8px' }),
                    }}
                    formatOptionLabel={(option) => <span>{option.label}</span>}
                />
            </Modal.Body>
            <Modal.Footer>
                <button className="btn btn-secondary" onClick={onHide}>
                    {formatMessage({ defaultMessage: 'Đóng' })}
                </button>
                <button
                    className="btn btn-primary"
                    disabled={!reasonFailOption?.value}
                    onClick={handleConfirm}
                >
                    {formatMessage({ defaultMessage: 'Xác nhận' })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalReason