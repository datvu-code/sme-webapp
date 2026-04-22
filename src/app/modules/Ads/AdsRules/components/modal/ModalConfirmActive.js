import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { RULES_STATUS } from '../../constants/AdsRuleConstant'
import WarningIcon from '../../../icons/warning-icon'

const ModalConfirmActive = ({ show, onHide, onConfirm, status }) => {
    const { formatMessage } = useIntl()

    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            onHide={onHide}
            centered
        >
            <Modal.Title style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'start' }}>
                {status == RULES_STATUS.INACTIVE && <WarningIcon />}
                <span style={{ marginLeft: status == RULES_STATUS.INACTIVE ? 8 : 0 }}>
                    {status == RULES_STATUS.ACTIVE
                        ? formatMessage({ defaultMessage: 'Xác nhận bật quy tắc' })
                        : formatMessage({ defaultMessage: 'Xác nhận tắt quy tắc' })
                    }
                </span>
            </Modal.Title>
            <Modal.Body>
                {status == RULES_STATUS.ACTIVE || status == undefined || status == null ? (
                    <div>
                        {formatMessage({
                            defaultMessage:
                                'Khi bật, các cấu hình đã thiết lập sẽ bắt đầu được áp dụng cho các chiến dịch liên quan. Bạn có chắc chắn muốn bật quy tắc này không?',
                        })}
                    </div>
                ) : (
                    <div>
                        {formatMessage({
                            defaultMessage:
                                'Quy tắc này đang được áp dụng, bạn có chắc chắn muốn tắt?',
                        })}
                    </div>
                )}
            </Modal.Body>
            <Modal.Footer style={{
                // height: '36px',
                padding: '0 21px 16px 21px',
                borderTop: 'none'
            }}>
                <button className='btn btn-secondary' onClick={onHide}>{formatMessage({ defaultMessage: 'Huỷ' })}</button>
                <button className='btn btn-primary' onClick={onConfirm}>{formatMessage({ defaultMessage: 'Xác nhận' })}</button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalConfirmActive