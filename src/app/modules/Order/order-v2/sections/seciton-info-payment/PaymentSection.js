import dayjs from "dayjs";
import { useFormikContext } from "formik";
import React, { useMemo, useRef, useState, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls';
import { ORDER_V2_KEYS } from "../../scripts";
import { formatNumberToCurrency } from '../../../../../../utils';
import PaymentItem from './PaymentItem';
import ModalAddPayment from './ModalAddPayment';
import { useOrderScript } from "../../OrderV2Script";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import mutate_coSavePaymentTransaction from '../../../../../../graphql/mutate_coSavePaymentTransaction';
import LoadingDialog from "../../../../FrameImage/LoadingDialog";
import { TRANSACTION_STATUS, STATUS_PAYMENT } from "../../../OrderUIHelpers";
import ModalQRPayment from "./ModalQRPayment";
import query_findOrderDetail from "../../../../../../graphql/query_findOrderDetail";
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { useOrderContext } from "../../OrderV2Context";
import { SOURCE } from "../../../source";
import ModalWarningChange from "./ModalWarningChange";
import { PACK_STATUS } from "./constant";

const PaymentSection = ({ action = 'create' }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();
    const { values, setFieldValue } = useFormikContext();
    const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
    const [showQRPaymentModal, setShowQRPaymentModal] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const { scripts } = useOrderScript();
    const isEdit = scripts?.is_edit;
    const paymentTransactions = values[ORDER_V2_KEYS.payment_transaction] || [];
    const isPlatform = values[ORDER_V2_KEYS.source] === SOURCE.PLATFORM;
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const { setIsRecalculateCod } = useOrderContext();
    const [showModalWarningChange, setShowModalWarningChange] = useState(false);

    const packStatus = scripts?.pack_status;
    const paymentSaveActionRef = useRef(null); // 'add' | 'update' | 'other'

    const handleShowQR = useCallback((transaction) => {
        setSelectedTransaction(transaction);
        setShowQRPaymentModal(true);
    }, []);

    const handleDeleteTransaction = useCallback((transactionToDelete) => {
        const updatedTransactions = paymentTransactions.filter(transaction => {
            if (transactionToDelete.indentifier && transaction.indentifier) {
                return transaction.indentifier !== transactionToDelete.indentifier;
            }
            return transaction !== transactionToDelete;
        });
        setFieldValue(ORDER_V2_KEYS.payment_transaction, updatedTransactions);
        setIsRecalculateCod(true);
    }, [paymentTransactions, setFieldValue, setIsRecalculateCod]);

    const customerMustPay = values[ORDER_V2_KEYS.paid_price] || 0;
    const isPaidValue = values[ORDER_V2_KEYS.is_paid] || 0;
    const isView = scripts?.is_view;

    const [getOrderDetail] = useLazyQuery(query_findOrderDetail, {
        variables: {
            id: values?.order_id
        },
        fetchPolicy: 'network-only',
    });

    const paidAmount = useMemo(() => {
        return paymentTransactions
            .filter(item => item?.status == TRANSACTION_STATUS.PAID)
            .reduce((sum, transaction) => sum + (transaction?.amount || 0), 0);
    }, [paymentTransactions]);

    // Tổng tiền của transactions cả paid và pending
    const totalTransactionAmount = useMemo(() => {
        return paymentTransactions
            .filter(item =>
                item?.status === TRANSACTION_STATUS.PAID ||
                item?.status === TRANSACTION_STATUS.PENDING
            )
            .reduce((sum, transaction) => sum + (transaction?.amount || 0), 0);
    }, [paymentTransactions]);

    // initialValues = paid_price - tổng tiền transactions (paid + pending)
    const initialValues = useMemo(() => {
        return customerMustPay - totalTransactionAmount;
    }, [customerMustPay, totalTransactionAmount]);

    const remainingAmount = useMemo(() => {
        return customerMustPay - paidAmount
    }, [customerMustPay, paidAmount]);

    const paymentStatus = useMemo(() => {
        if (isPaidValue) return STATUS_PAYMENT.find(item => item.value == isPaidValue);
        const status =
            remainingAmount <= 0 && customerMustPay > 0
                ? STATUS_PAYMENT[1]
                : remainingAmount < customerMustPay
                    ? STATUS_PAYMENT[2]
                    : STATUS_PAYMENT[0];
        return { label: status?.label, color: status?.color };
    }, [remainingAmount, customerMustPay, isPaidValue]);

    const [mutateSavePayment, { loading }] = useMutation(mutate_coSavePaymentTransaction, {
        onCompleted: (data) => {
            getOrderDetail();
            if (data?.coSavePaymentTransaction?.success == 1) {
                addToast(formatMessage({ defaultMessage: "Cập nhật thanh toán thành công" }), { appearance: "success" });
                // Không show warning khi đang "Cập nhật thanh toán", "Xác nhận thanh toán" hoặc "Hủy thanh toán"
                const shouldNotShowWarning = ['update', 'confirm', 'cancel'].includes(paymentSaveActionRef.current);
                if (!shouldNotShowWarning && packStatus != PACK_STATUS.CANCELLED) {
                    setShowModalWarningChange(true);
                }
            } else {
                addToast(data?.coSavePaymentTransaction?.message || formatMessage({ defaultMessage: "Cập nhật thanh toán thất bại" }), { appearance: "error" });
            }
            paymentSaveActionRef.current = null;
        },
        onError: (error) => {
            addToast(error.message || formatMessage({ defaultMessage: "Cập nhật thanh toán thất bại" }), { appearance: "error" });
            paymentSaveActionRef.current = null;
        }
    });

    const mutateSavePaymentWithContext = useCallback((options, saveAction) => {
        paymentSaveActionRef.current = saveAction || 'other';
        return mutateSavePayment(options);
    }, [mutateSavePayment]);

    const mappedPayments = useMemo(() => {
        return paymentTransactions.map((transaction, index) => {
            const accountNameParts = [
                transaction?.payment_account_name,
                transaction?.method_name,
                transaction?.bank_name,
                transaction?.portal_name,
            ].filter(part => !!part);
            const accountName = accountNameParts.length > 0 ? accountNameParts.join(' - ') : '';
            const transactionImageUrl = transaction?.payment_images?.[0] || null;
            const transactionImage = transactionImageUrl ? transactionImageUrl.split('/').pop() : null;

            return {
                id: transaction?.id || null,
                amount: transaction?.amount || 0,
                accountName: accountName,
                status: transaction?.status || TRANSACTION_STATUS.PENDING,
                method: transaction?.method_name || '',
                paymentMethod: transaction?.payment_method || '',
                transactionId: transaction?.payment_ref || transaction?.payment_code || '--',
                transactionImage: transactionImage,
                transactionImageUrl: transactionImageUrl,
                paymentDate: transaction?.payment_date ? dayjs.unix(transaction.payment_date).format('YYYY-MM-DD HH:mm:ss') : '',
                creationDate: transaction?.created_at,
                portalCode: transaction?.portal_code,
            };
        });
    }, [paymentTransactions]);

    const buildUpdatedTransaction = useCallback((originalTransaction, status) => {
        const paymentImages = originalTransaction?.payment_images || [];

        return {
            amount: parseFloat(originalTransaction.amount),
            bank_id: originalTransaction?.bank_id || null,
            bank_name: originalTransaction?.bank_name || null,
            id: originalTransaction?.id || null,
            method_id: originalTransaction?.method_id || null,
            method_name: originalTransaction?.method_name || null,
            order_id: values?.order_id || null,
            payment_account_id: originalTransaction?.payment_account_id || null,
            payment_account_method_id: originalTransaction?.payment_account_method_id || null,
            payment_account_name: originalTransaction?.payment_account_name || null,
            payment_date: originalTransaction?.payment_date || null,
            payment_due_date: originalTransaction?.payment_due_date || null,
            payment_images: paymentImages,
            payment_method: originalTransaction?.payment_method || null,
            payment_code: originalTransaction?.payment_code || null,
            payment_ref: originalTransaction?.payment_ref || null,
            portal_code: originalTransaction?.portal_code || null,
            portal_id: originalTransaction?.portal_id || null,
            portal_name: originalTransaction?.portal_name || null,
            ref_order_id: originalTransaction?.ref_order_id || null,
            source: originalTransaction?.source || null,
            status,
        };
    }, [values?.order_id]);

    const handleConfirmPayment = async (originalTransaction) => {
        try {
            const updatedTransaction = buildUpdatedTransaction(
                originalTransaction,
                TRANSACTION_STATUS.PAID
            );

            const payload = { payment_transaction: updatedTransaction };

            await mutateSavePaymentWithContext({ variables: payload }, 'confirm');

            const currentTransactions = values[ORDER_V2_KEYS.payment_transaction] || [];
            const updatedTransactions = currentTransactions.map(transaction =>
                (originalTransaction.id && transaction.id === originalTransaction.id) ||
                    (transaction === originalTransaction)
                    ? { ...transaction, status: TRANSACTION_STATUS.PAID }
                    : transaction
            );
            setFieldValue(ORDER_V2_KEYS.payment_transaction, updatedTransactions);
            setIsRecalculateCod(true);

        } catch (error) {
            console.error('Error confirming payment:', error);
            addToast(formatMessage({ defaultMessage: 'Xác nhận thanh toán thất bại' }), { appearance: 'error' });
        }
    };

    const handleCancelPayment = async (originalTransaction) => {
        try {
            const updatedTransaction = buildUpdatedTransaction(
                originalTransaction,
                TRANSACTION_STATUS.CANCEL
            );

            const payload = { payment_transaction: updatedTransaction };

            await mutateSavePaymentWithContext({ variables: payload }, 'cancel');

            // Cập nhật lại transaction trong form
            const currentTransactions = values[ORDER_V2_KEYS.payment_transaction] || [];
            const updatedTransactions = currentTransactions.map(transaction =>
                (originalTransaction.id && transaction.id === originalTransaction.id) ||
                    (transaction === originalTransaction)
                    ? { ...transaction, status: TRANSACTION_STATUS.CANCEL }
                    : transaction
            );
            setFieldValue(ORDER_V2_KEYS.payment_transaction, updatedTransactions);
            setIsRecalculateCod(true);

        } catch (error) {
            console.error('Error canceling payment:', error);
            addToast(formatMessage({ defaultMessage: 'Hủy thanh toán thất bại' }), { appearance: 'error' });
        }
    };

    return (
        <Card style={{ borderRadius: 8, backgroundColor: '#fff' }}>
            <LoadingDialog show={loading} />
            <CardBody>
                <div className='d-flex align-items-center justify-content-between mb-4' style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '16px' }}>
                    <div className='d-flex align-items-center' style={{ gap: '12px' }}>
                        <h5 className='mb-0' style={{ fontSize: '18px', fontWeight: 600 }}>
                            {formatMessage({ defaultMessage: "Thông tin thanh toán" })}
                        </h5>
                        <span
                            style={{
                                padding: '4px 12px',
                                borderRadius: '4px',
                                border: `1px solid ${paymentStatus.color}`,
                                fontSize: '14px',
                                backgroundColor: '#fff',
                                color: paymentStatus.color
                            }}
                        >
                            {paymentStatus.label}
                        </span>
                    </div>
                    {action == 'create' ? (
                        <button
                            className='btn btn-primary'
                            disabled={customerMustPay <= 0 || customerMustPay <= paidAmount || isEdit || isPlatform}
                            onClick={() => setShowAddPaymentModal(true)}
                        >
                            + {formatMessage({ defaultMessage: "Thêm thanh toán" })}
                        </button>
                    ) : (
                        <AuthorizationWrapper keys={['order_detail_add_transaction']}>
                            <button
                                className='btn btn-primary'
                                disabled={customerMustPay <= 0 || customerMustPay <= paidAmount || isEdit || isPlatform}
                                onClick={() => setShowAddPaymentModal(true)}
                            >
                                + {formatMessage({ defaultMessage: "Thêm thanh toán" })}
                            </button>
                        </AuthorizationWrapper>
                    )}
                </div>
                {!isPlatform && (
                    <div className='d-flex justify-content-between mt-2 rounded-sm p-4' style={{ gap: '32px', backgroundColor: '#F9F9F9' }}>
                        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1, gap: '8px' }}>
                            <span style={{ fontSize: '14px', color: '#6c757d', marginBottom: 0 }}>
                                {formatMessage({ defaultMessage: 'Khách phải trả' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000', fontWeight: 500 }}>
                                {formatNumberToCurrency(customerMustPay)}₫
                            </span>
                        </div>
                        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1, gap: '8px' }}>
                            <span style={{ fontSize: '14px', color: '#6c757d', marginBottom: 0 }}>
                                {formatMessage({ defaultMessage: 'Đã thanh toán' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: '#000', fontWeight: 500 }}>
                                {formatNumberToCurrency(paidAmount)}₫
                            </span>
                        </div>
                        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1, gap: '8px' }}>
                            <span style={{ fontSize: '14px', color: '#6c757d', marginBottom: 0 }}>
                                {formatMessage({ defaultMessage: 'Còn phải trả' })}:
                            </span>
                            <span style={{ fontSize: '14px', color: remainingAmount > 0 ? '#dc3545' : '#000', fontWeight: 500 }}>
                                {remainingAmount < 0 ? 0 : formatNumberToCurrency(remainingAmount)}₫
                            </span>
                        </div>
                    </div>
                )}

                {/* Payment List */}
                <div className='mt-4'>
                    {mappedPayments.length > 0 ? (
                        mappedPayments.map((payment, index) => {
                            const originalTransaction = paymentTransactions[index];
                            return (
                                <PaymentItem
                                    key={payment.id || `payment_${index}`}
                                    payment={payment}
                                    onUpdate={() => {
                                        setEditingTransaction(originalTransaction);
                                        setShowAddPaymentModal(true);
                                    }}
                                    originalTransaction={originalTransaction}
                                    onConfirm={handleConfirmPayment}
                                    onCancel={handleCancelPayment}
                                    onDelete={() => {
                                        handleDeleteTransaction(originalTransaction);
                                    }}
                                    onShowQR={handleShowQR}
                                />
                            );
                        })
                    ) : (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
                            {formatMessage({ defaultMessage: 'Chưa có giao dịch thanh toán nào' })}
                        </div>
                    )}
                </div>
            </CardBody>

            <ModalAddPayment
                show={showAddPaymentModal}
                onHide={() => {
                    setShowAddPaymentModal(false);
                    setEditingTransaction(null);
                    paymentSaveActionRef.current = null;
                }}
                initialAmount={initialValues}
                editingTransaction={editingTransaction}
                isView={isView}
                mutateSavePayment={(options) =>
                    mutateSavePaymentWithContext(options, editingTransaction ? 'update' : 'add')
                }
            />
            <ModalQRPayment
                show={showQRPaymentModal}
                onHide={() => {
                    setShowQRPaymentModal(false);
                    setSelectedTransaction(null)
                }}
                originalTransaction={selectedTransaction} />

            <ModalWarningChange
                show={showModalWarningChange}
                onHide={() => {
                    setShowModalWarningChange(false);
                }}
                packStatus={packStatus}
                orderId={values?.order_id || null}
            />
        </Card>
    )
}

export default PaymentSection