import React from 'react'
import { Modal, ModalBody, ModalFooter, ModalTitle } from 'react-bootstrap'
import { useIntl } from 'react-intl'

const ConfirmRemoveModal = ({ onHide, onConfirm, workspace, show }) => {
  const { formatMessage } = useIntl()
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
    >
      <ModalTitle style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'start' }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clip-path="url(#clip0_283_742)">
            <path d="M9 0.75C4.44375 0.75 0.75 4.44375 0.75 9C0.75 13.5562 4.44375 17.25 9 17.25C13.5562 17.25 17.25 13.5562 17.25 9C17.25 4.44375 13.5562 0.75 9 0.75ZM9.753 11.625V13.128H8.25V11.625H9.753ZM8.25 10.5V4.875H9.75V10.5H8.25Z" fill="#EFAF00" />
          </g>
          <defs>
            <clipPath id="clip0_283_742">
              <rect width="18" height="18" fill="white" transform="matrix(-1 0 0 -1 18 18)" />
            </clipPath>
          </defs>
        </svg>
        <span style={{ marginLeft: '8px' }}>
          {formatMessage({ defaultMessage: 'Xác nhận xóa' })}
        </span>
      </ModalTitle>
      <ModalBody>
        <div className='text-center'>
          {formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn xóa template {name}?' }, { name: workspace?.name })}
        </div>
      </ModalBody>
      <ModalFooter style={{
        height: '48px',
        padding: '0 21px 16px 21px',
        borderTop: 'none'
      }}>
        <button className='btn btn-secondary' onClick={onHide}>
          {formatMessage({ defaultMessage: 'Huỷ' })}
        </button>
        <button className='btn btn-primary' onClick={onConfirm}>
          {formatMessage({ defaultMessage: 'Xóa' })}
        </button>
      </ModalFooter>
    </Modal>
  )
}

export default ConfirmRemoveModal