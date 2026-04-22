import React, { useState, useMemo, useEffect } from 'react';
import { useIntl } from 'react-intl';
import { formatNumberToCurrency } from '../../../../../../utils';
import { useOrderScript } from '../../OrderV2Script';
import { PAYMENT_METHOD, TRANSACTION_STATUS } from '../../../OrderUIHelpers';
import { PAYMENT } from '../../../return-order/order/order-returned-helper';
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper';

const PaymentItem = ({ payment, onUpdate, onConfirm, onCancel, originalTransaction, onDelete, onShowQR }) => {
    const { formatMessage } = useIntl();
    const { scripts } = useOrderScript();
    const { is_edit: isEdit, is_view: isView } = scripts || {};
    const edit = !!scripts?.edit;
    const [isExpanded, setIsExpanded] = useState(!edit);

    useEffect(() => {
        if (!edit) {
            setIsExpanded(true);
        }
    }, [edit]);

    const statusConfig = useMemo(() => ({
        [TRANSACTION_STATUS.PENDING]: { color: '#ff9800', label: formatMessage({ defaultMessage: 'Chờ thanh toán' }) },
        [TRANSACTION_STATUS.PAID]: { color: '#35955b', label: formatMessage({ defaultMessage: 'Đã thanh toán' }) },
        [TRANSACTION_STATUS.FAIL]: { color: '#dc3545', label: formatMessage({ defaultMessage: 'Thất bại' }) },
        [TRANSACTION_STATUS.CANCEL]: { color: '#dc3545', label: formatMessage({ defaultMessage: 'Đã hủy' }) }
    }), [formatMessage]);

    const { color: statusColor = '#6c757d', label: statusLabel = payment.status } =
        statusConfig[payment.status] || {};

    const handleConfirmPayment = () => onConfirm?.(originalTransaction);
    const handleCancelPayment = () => onCancel?.(originalTransaction);
    const handleUpdatePayment = () => onUpdate?.();
    const handleShowQR = () => onShowQR?.(originalTransaction);

    const canModify = isView && ![TRANSACTION_STATUS.PAID, TRANSACTION_STATUS.CANCEL].includes(payment.status);

    const ActionButton = ({ icon, label, onClick }) => (
        <button
            className='btn'
            style={{
                backgroundColor: '#f5f5f5',
                color: '#333',
                border: '1px solid #e0e0e0',
                fontSize: '14px',
                padding: '6px 15px'
            }}
            onClick={onClick}
        >
            {icon && <i className={`fas ${icon} mr-2`} style={{ fontSize: '12px' }}></i>}
            {label}
        </button>
    );

    return (
        <div
            style={{
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#fff'
            }}
        >
            <div className='d-flex align-items-center justify-content-between mb-3'>
                <div className='d-flex align-items-center mr-2' style={{ gap: '8px', flex: 1 }}>
                    <div
                        style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: statusColor,
                            flexShrink: 0
                        }}
                    />
                    <span style={{ fontSize: '14px', color: '#000' }}>
                        {formatMessage({ defaultMessage: 'Thanh toán' })}{' '}
                        <strong>{formatNumberToCurrency(payment.amount)}₫</strong>
                        {payment.paymentMethod !== PAYMENT.CASH && (
                            <>
                                {' '}{formatMessage({ defaultMessage: 'vào tài khoản' })}{' '}
                                <strong>{payment.accountName}</strong>
                            </>
                        )}
                    </span>

                    <span
                        onClick={() => setIsExpanded(!isExpanded)}
                        style={{ cursor: 'pointer', marginLeft: '8px', display: 'inline-flex', alignItems: 'center' }}
                    >
                        <svg
                            xmlns='http://www.w3.org/2000/svg'
                            width='16'
                            height='16'
                            fill='currentColor'
                            viewBox='0 0 16 16'
                            style={{
                                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s ease'
                            }}
                        >
                            <path
                                fillRule='evenodd'
                                d='M7.646 4.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1-.708.708L8 5.707l-5.646 5.647a.5.5 0 0 1-.708-.708z'
                            />
                        </svg>
                    </span>
                </div>
                <span style={{ color: statusColor, fontSize: '14px', fontWeight: 500 }}>{statusLabel}</span>
            </div>

            {isExpanded && (
                <div
                    style={{
                        borderTop: '1px solid #e0e0e0',
                        paddingTop: '16px',
                        marginTop: '12px'
                    }}
                >
                    <div className='row'>
                        <div className='col-6'>
                            {[
                                { label: 'Phương thức', value: payment.method },
                                { label: 'Mã giao dịch', value: payment.transactionId || '--' },
                                {
                                    label: 'Ảnh giao dịch',
                                    value: payment.transactionImageUrl ? (
                                        <a
                                            href={payment.transactionImageUrl}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            style={{
                                                fontSize: '14px',
                                                color: '#007bff',
                                                textDecoration: 'underline',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {payment.transactionImage}
                                        </a>
                                    ) : ('--')
                                }
                            ].map((item, i) => (
                                <div key={i} className='d-flex justify-content-between align-items-center mb-3'>
                                    <span style={{ fontSize: '13px', color: '#6c757d' }}>{item.label}:</span>
                                    <span style={{ fontSize: '13px', color: '#000' }}>{item.value}</span>
                                </div>
                            ))}
                        </div>

                        <div className='col-6'>
                            {[
                                {
                                    label: formatMessage({ defaultMessage: 'Ngày thanh toán' }),
                                    value: payment.paymentDate || '--'
                                },
                                { label: formatMessage({ defaultMessage: 'Ngày tạo' }), value: payment.creationDate || '--' },
                            ].map((item, i) => (
                                <div key={i} className='d-flex justify-content-between align-items-center mb-3'>
                                    <span style={{ fontSize: '13px', color: '#6c757d' }}>{item.label}:</span>
                                    <span style={{ fontSize: '13px', color: '#000' }}>{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {!isEdit && (
                        <div
                            className='d-flex justify-content-start'
                            style={{ gap: '15px', marginTop: '16px', flexWrap: 'wrap' }}
                        >
                            {payment.status !== TRANSACTION_STATUS.CANCEL && canModify && (
                                <>
                                    <AuthorizationWrapper keys={['order_detail_accept_transaction']}>
                                        <ActionButton
                                            icon='fa-check'
                                            label={formatMessage({ defaultMessage: 'Xác nhận thanh toán' })}
                                            onClick={handleConfirmPayment}
                                        />
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['order_detail_cancel_transaction']}>
                                        <ActionButton
                                            icon='fa-times'
                                            label={formatMessage({ defaultMessage: 'Hủy thanh toán' })}
                                            onClick={handleCancelPayment}
                                        />
                                    </AuthorizationWrapper>
                                </>
                            )}
                            {(!isView || (isView && payment.status !== TRANSACTION_STATUS.FAIL && payment.portalCode === PAYMENT_METHOD.MANUAL)) && (
                                <ActionButton
                                    icon='fa-pencil-alt'
                                    label={formatMessage({ defaultMessage: 'Cập nhật thanh toán' })}
                                    onClick={handleUpdatePayment}
                                />
                            )}
                            {!edit && payment.status !== TRANSACTION_STATUS.CANCEL && (
                                <ActionButton
                                    icon='fa-trash'
                                    label={formatMessage({ defaultMessage: 'Xóa thanh toán' })}
                                    onClick={onDelete}
                                />
                            )}
                            {payment.status !== TRANSACTION_STATUS.CANCEL && isView && canModify && payment.portalCode !== PAYMENT_METHOD.MANUAL && (
                                <ActionButton
                                    icon='fa-qrcode'
                                    label={formatMessage({ defaultMessage: 'Xem QR' })}
                                    onClick={handleShowQR}
                                />
                            )}
                        </div>
                    )}
                </div>
            )
            }
        </div >
    );
};

export default PaymentItem;