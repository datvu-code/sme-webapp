import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import WarningIcon from '../../../icons/warning-icon'
import { RULES_STATUS } from '../../constants/AdsRuleConstant'

const ModalConfirmRemove = ({ show, onHide, onConfirm, status }) => {
    const { formatMessage } = useIntl()

    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            onHide={onHide}
            centered
        >
            <Modal.Title style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'start' }}>
                <WarningIcon />
                <span style={{ marginLeft: '8px' }}>
                    {formatMessage({ defaultMessage: 'Xác nhận xóa' })}
                </span>
            </Modal.Title>
            <Modal.Body>
                {status == RULES_STATUS.ACTIVE ? (
                    <div>
                        {formatMessage({ defaultMessage: 'Quy tắc này đang được BẬT và áp dụng cho chiến dịch. Nếu xoá, hệ thống sẽ ngừng tối ưu tự động ngay lập tức. Bạn có chắc chắn muốn xoá?' })}
                    </div>
                ) : (
                    <div>
                        {formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn xoá quy tắc này?' })}
                    </div>
                )}
            </Modal.Body>
            <Modal.Footer style={{
                padding: '0 21px 16px 21px',
                borderTop: 'none'
            }}>
                <button className='btn btn-secondary' onClick={onHide}>{formatMessage({ defaultMessage: 'Huỷ' })}</button>
                <button className='btn btn-primary' onClick={onConfirm}>{formatMessage({ defaultMessage: 'Xoá' })}</button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalConfirmRemove