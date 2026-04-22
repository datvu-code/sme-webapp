import React, { useState } from 'react'
import { Modal, ModalBody, ModalFooter, ModalTitle } from 'react-bootstrap'
import { useIntl } from 'react-intl'

const ConfirmActiveModal = ({ onHide, onConfirm, workspace, show, isSaving = false }) => {
    const { formatMessage } = useIntl()
    const [checked, setChecked] = useState(false)

    return (
        <Modal show={show} onHide={onHide} centered>
            <ModalTitle style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'start' }}>
                {formatMessage({ defaultMessage: 'Xác nhận áp dụng template' })}
            </ModalTitle>
            <ModalBody>
                <div>
                    {formatMessage(
                        { defaultMessage: 'Template này sẽ thay thế template hiện tại đang sử dụng trên Homepage?' },
                        { name: workspace?.name }
                    )}
                </div>

                <div className="d-flex align-items-center mt-5 text-center">
                    <input
                        type="checkbox"
                        style={{ width: '16px', height: '16px', accentColor: '#ff5629' }}
                        id="confirm-active-modal"
                        checked={checked}
                        onChange={() => setChecked(!checked)}
                    />

                    <label className="form-check-label ml-2" htmlFor="confirm-active-modal" >
                        {formatMessage({ defaultMessage: 'Không nhắc lại lần sau' })}
                    </label>
                </div>
            </ModalBody>

            <ModalFooter
                style={{
                    height: '56px',
                    padding: '0 21px 16px 21px',
                    borderTop: 'none'
                }}
            >
                <button className="btn btn-secondary" onClick={onHide} disabled={isSaving}>
                    {formatMessage({ defaultMessage: 'Huỷ' })}
                </button>

                <button
                    className="btn btn-primary"
                    onClick={() => onConfirm(checked)}
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <>
                            <span className="spinner-border spinner-border-sm mr-2" />
                            {formatMessage({ defaultMessage: 'Đang xử lý...' })}
                        </>
                    ) : (
                        formatMessage({ defaultMessage: 'Áp dụng' })
                    )}
                </button>
            </ModalFooter>
        </Modal>
    )
}

export default ConfirmActiveModal