import React, { useState, useMemo, useCallback } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { Field, useFormikContext } from 'formik';
import DatePicker from 'rsuite/DatePicker';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { ORDER_V2_KEYS } from '../../scripts';
import { useToasts } from 'react-toast-notifications';
import FileUpload from '../section-info-product/FileUpload';
import { InputVertical } from '../../../../../../_metronic/_partials/controls';
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { useQuery } from '@apollo/client';
import { SOURCE } from '../../../source';
import query_coGetPaymentMethodAccounts from '../../../../../../graphql/query_coGetPaymentMethodAccounts';
import { useOrderContext } from '../../OrderV2Context';
import { PAYMENT } from '../../../return-order/order/order-returned-helper';

const ModalAddPayment = ({ show, onHide, editingTransaction, isView, mutateSavePayment, initialAmount }) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue } = useFormikContext();
    const { addToast } = useToasts();
    const user = useSelector(state => state.auth.user);
    const { setIsRecalculateCod } = useOrderContext();

    const { data: paymentMethods } = useQuery(query_coGetPaymentMethodAccounts);

    const [transactionImageData, setTransactionImageData] = useState(null);
    const [isConfirmed, setIsConfirmed] = useState(false);

    const accountOptions = useMemo(() => {
        if (!paymentMethods?.coGetPaymentMethodAccounts) return [];
        return paymentMethods.coGetPaymentMethodAccounts.map(method => ({
            value: method.identifier,
            ...method
        }));
    }, [paymentMethods]);

    const disabledFutureDate = (date, selectDate, selectedDone, target) => {
        const now = dayjs(date).unix() + 60;
        const hourStartNow = dayjs(values[ORDER_V2_KEYS.order_at]).unix() - 86400;
        if (now === hourStartNow && target === 'TOOLBAR_BUTTON_OK') return true;
        return now < hourStartNow;
    };

    const selectedAccount = values[ORDER_V2_KEYS.payment_account_modal];
    const isCashMethod = useMemo(() => {
        return selectedAccount?.portal_code === SOURCE.MANUAL;
    }, [selectedAccount]);

    // Kiểm tra xem có phải đang ở chế độ view và đang cập nhật không
    const isEditMode = isView && editingTransaction;

    const resetCommonFields = useCallback(() => {
        setFieldValue(ORDER_V2_KEYS.payment_transaction_code_modal, '');
        setFieldValue(ORDER_V2_KEYS.payment_date_modal, null);
        setFieldValue(ORDER_V2_KEYS.payment_expired_date_modal, null);
        setTransactionImageData(null);
        setIsConfirmed(false);
    }, [setFieldValue]);

    const handleReset = useCallback((initialAmount) => {
        setFieldValue(ORDER_V2_KEYS.payment_account_modal, null);
        setFieldValue(ORDER_V2_KEYS.payment_amount_modal, initialAmount || 0);
        setFieldValue(ORDER_V2_KEYS.payment_method_modal, null);
        resetCommonFields();
    }, [setFieldValue, resetCommonFields]);

    React.useEffect(() => {
        if (editingTransaction && show && accountOptions.length > 0) {
            // Tìm account khớp với transaction đang edit
            // Ưu tiên so sánh payment_account_id (chính xác nhất)
            let matchingAccount = accountOptions.find(option => {
                // So sánh payment_account_id với bank_account_id
                if (editingTransaction.payment_account_id && option.bank_account_id) {
                    return editingTransaction.payment_account_id === option.bank_account_id;
                }
                return false;
            });

            // Nếu không tìm thấy theo payment_account_id, thử payment_account_method_id
            if (!matchingAccount && editingTransaction.payment_account_method_id) {
                matchingAccount = accountOptions.find(option =>
                    option.payment_account_method_id === editingTransaction.payment_account_method_id
                );
            }

            // Nếu vẫn không tìm thấy, thử method_id kèm portal_code để chính xác hơn
            if (!matchingAccount && editingTransaction.method_id) {
                matchingAccount = accountOptions.find(option => {
                    const methodMatch = option.method_id === editingTransaction.method_id;
                    const portalMatch = !editingTransaction.portal_code || option.portal_code === editingTransaction.portal_code;
                    return methodMatch && portalMatch;
                });
            }

            // Fallback: chỉ so sánh method_id (có thể không chính xác nếu có nhiều account cùng method_id)
            if (!matchingAccount && editingTransaction.method_id) {
                matchingAccount = accountOptions.find(option =>
                    option.method_id === editingTransaction.method_id
                );
            }

            // Set account hoặc reset về null nếu không tìm thấy
            setFieldValue(ORDER_V2_KEYS.payment_account_modal, matchingAccount || null);

            setFieldValue(ORDER_V2_KEYS.payment_amount_modal, editingTransaction.amount || '');
            setFieldValue(ORDER_V2_KEYS.payment_transaction_code_modal, editingTransaction.payment_ref || editingTransaction.payment_code || '');
            setFieldValue(ORDER_V2_KEYS.payment_date_modal, editingTransaction.payment_date || null);
            setFieldValue(ORDER_V2_KEYS.payment_expired_date_modal, editingTransaction.payment_due_date || null);

            const existingImageSource = editingTransaction.payment_images?.[0];
            if (existingImageSource) {
                setTransactionImageData({
                    source: existingImageSource,
                    id: `payment_image_${editingTransaction.id || Date.now()}`,
                });
            } else {
                setTransactionImageData(null);
            }

            setIsConfirmed(editingTransaction.status === 'paid');
        } else if (!editingTransaction && show) {
            handleReset(initialAmount);
            const defaultAccount = accountOptions.find(option =>
                option.payment_method === PAYMENT.CASH && option.portal_code === SOURCE.MANUAL
            );
            if (defaultAccount) {
                setFieldValue(ORDER_V2_KEYS.payment_account_modal, defaultAccount);
            }
        }
    }, [editingTransaction, show, accountOptions, setFieldValue, handleReset, initialAmount]);

    const handleSave = async () => {
        if (!values[ORDER_V2_KEYS.payment_account_modal]) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn tài khoản' }), { appearance: 'error' });
            return;
        }
        if (!values[ORDER_V2_KEYS.payment_amount_modal] || parseFloat(values[ORDER_V2_KEYS.payment_amount_modal]) <= 0) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập số tiền hợp lệ' }), { appearance: 'error' });
            return;
        }

        const selectedAccount = values[ORDER_V2_KEYS.payment_account_modal];

        // Xử lý payment_images: ưu tiên ảnh mới, nếu không có thì giữ ảnh cũ (khi edit)
        let paymentImages = [];
        if (transactionImageData?.source) {
            // Có ảnh mới đã upload xong
            paymentImages = [transactionImageData.source];
        } else if (transactionImageData === null) {
            // Người dùng đã xóa ảnh (onRemove được gọi) - xóa ảnh
            paymentImages = [];
        } else if (transactionImageData?.file && !transactionImageData?.source) {
            // Ảnh đang được upload (có file nhưng chưa có source)
            // Nếu đang edit, giữ lại ảnh cũ để không mất dữ liệu
            if (editingTransaction?.payment_images && editingTransaction.payment_images.length > 0) {
                paymentImages = editingTransaction.payment_images;
            } else {
                // Tạo mới và đang upload, đợi upload xong
                addToast(formatMessage({ defaultMessage: 'Vui lòng đợi ảnh upload xong trước khi lưu' }), { appearance: 'warning' });
                return;
            }
        } else if (editingTransaction?.payment_images && editingTransaction.payment_images.length > 0) {
            // Đang edit và không có ảnh mới hoặc transactionImageData là undefined, giữ lại ảnh cũ
            paymentImages = editingTransaction.payment_images;
        } else {
            // Trường hợp mặc định: không có ảnh
            paymentImages = [];
        }

        // Khi cập nhật ở màn view, giữ nguyên status ban đầu
        // Chỉ thay đổi status khi tạo mới hoặc khi user thay đổi checkbox (nếu được phép)
        let status;
        if (isView && editingTransaction) {
            // Giữ nguyên status ban đầu khi cập nhật ở màn view
            status = editingTransaction.status || 'pending';
        } else {
            // Tạo mới hoặc không phải màn view: dựa vào checkbox
            status = isConfirmed ? 'paid' : 'pending';
        }

        const updatedTransaction = {
            amount: parseFloat(values[ORDER_V2_KEYS.payment_amount_modal]),
            bank_id: selectedAccount?.bank_id || null,
            bank_name: selectedAccount?.bank_name || null,
            created_at: editingTransaction?.created_at
                ? dayjs(editingTransaction.created_at).format('YYYY-MM-DD HH:mm:ss')
                : dayjs().format('YYYY-MM-DD HH:mm:ss'),
            created_by_id: user?.sme_id || null,
            created_by_name: user?.email || null,
            id: editingTransaction?.id || null,
            method_id: selectedAccount?.method_id || null,
            method_name: selectedAccount?.method_name || null,
            order_id: values?.order_id || null,
            payment_account_id: selectedAccount?.bank_account_id || null,
            payment_account_method_id: selectedAccount?.payment_account_method_id || null,
            payment_account_name: selectedAccount?.bank_account_name || null,
            payment_account_number: selectedAccount?.payment_account_number || null,
            payment_date: (selectedAccount?.portal_code === SOURCE.MANUAL) ? (values[ORDER_V2_KEYS.payment_date_modal] ? values[ORDER_V2_KEYS.payment_date_modal] : dayjs().unix()) : null,
            payment_due_date: values[ORDER_V2_KEYS.payment_expired_date_modal] || null,
            payment_images: paymentImages,
            payment_method: selectedAccount?.payment_method || null,
            payment_code: values[ORDER_V2_KEYS.payment_transaction_code_modal] || null,
            payment_ref: selectedAccount?.payment_code || null,
            portal_code: selectedAccount?.portal_code || null,
            portal_id: selectedAccount?.portal_id || null,
            portal_name: selectedAccount?.portal_name || null,
            ref_order_id: editingTransaction?.ref_order_id || null,
            source: editingTransaction?.source || SOURCE.MANUAL,
            status: status,
        };

        const currentTransactions = values[ORDER_V2_KEYS.payment_transaction] || [];
        let updatedTransactions;

        if (editingTransaction) {
            updatedTransactions = currentTransactions.map(transaction =>
                editingTransaction.id && transaction.id
                    ? transaction.id === editingTransaction.id
                        ? updatedTransaction
                        : transaction
                    : transaction === editingTransaction
                        ? updatedTransaction
                        : transaction
            );
        } else {
            updatedTransactions = [...currentTransactions, updatedTransaction];
        }

        setFieldValue(ORDER_V2_KEYS.payment_transaction, updatedTransactions);
        try {
            const { created_at, ...payloadWithoutCreatedAt } = updatedTransaction;
            const payload = { payment_transaction: payloadWithoutCreatedAt };
            if (isView) {
                await mutateSavePayment({ variables: payload });
            }
        } catch (error) {
            console.error('Error saving payment transaction:', error);
        }
        setIsRecalculateCod(true);
        handleReset();
        onHide();
    };



    const handleClose = () => {
        handleReset();
        onHide();
    };

    const modalTitle = editingTransaction
        ? formatMessage({ defaultMessage: 'Cập nhật thanh toán' })
        : formatMessage({ defaultMessage: 'Thêm thanh toán' });
    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            backdrop={true}
            dialogClassName="body-dialog-connect"
            size="lg"
        >
            <Modal.Header>
                <Modal.Title style={{ fontSize: '18px', fontWeight: 600 }}>
                    {modalTitle}
                </Modal.Title>
                <i
                    className="fas fa-times"
                    onClick={handleClose}
                    style={{
                        cursor: 'pointer',
                        fontSize: '20px',
                        color: '#6c757d'
                    }}
                />
            </Modal.Header>
            <Modal.Body className="cursor-default" style={{ padding: '24px' }}>
                <div className="row m-0">
                    <div className="col-6 pt-3" style={{ background: "#fff" }}>
                        <div className="form-group mb-3">
                            <Field
                                name={ORDER_V2_KEYS.payment_account_modal}
                                component={ReSelectVertical}
                                label={formatMessage({ defaultMessage: 'Tài khoản' })}
                                placeholder={formatMessage({ defaultMessage: 'Chọn tài khoản' })}
                                options={accountOptions}
                                isClearable={false}
                                value={values[ORDER_V2_KEYS.payment_account_modal]}
                                required
                                isForUT02={true}
                                customFeedbackLabel={' '}
                                style={{ marginBottom: 0 }}
                                isDisabled={isEditMode}
                                onChanged={(newAccount) => {
                                    resetCommonFields(newAccount);
                                }}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <Field
                                name={ORDER_V2_KEYS.payment_transaction_code_modal}
                                component={InputVertical}
                                label={formatMessage({ defaultMessage: 'Mã giao dịch' })}
                                placeholder={formatMessage({ defaultMessage: 'Nhập mã giao dịch' })}
                                disabled={isEditMode ? false : !isCashMethod}
                                customFeedbackLabel={' '}
                                style={{ marginBottom: 0 }}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="col-form-label" style={{ fontSize: '12px', marginBottom: '4px' }}>
                                {formatMessage({ defaultMessage: 'Hạn thanh toán' })}
                            </label>
                            <DatePicker
                                className="date-reserve-options w-100"
                                format="dd/MM/yyyy HH:mm"
                                placeholder={formatMessage({ defaultMessage: 'Chọn hạn thanh toán' })}
                                placement="topStart"
                                disabled={isEditMode}
                                disabledDate={disabledFutureDate}
                                cleanable={true}
                                value={values[ORDER_V2_KEYS.payment_expired_date_modal] ? new Date(values[ORDER_V2_KEYS.payment_expired_date_modal] * 1000) : null}
                                onChange={(value) => {
                                    setFieldValue(ORDER_V2_KEYS.payment_expired_date_modal, value ? dayjs(value).unix() : null);
                                }}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                    today: formatMessage({ defaultMessage: "Hôm nay" }),
                                    yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                    hours: formatMessage({ defaultMessage: "Giờ" }),
                                    minutes: formatMessage({ defaultMessage: "Phút" }),
                                    seconds: formatMessage({ defaultMessage: "Giây" }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                        </div>
                    </div>

                    <div className="col-6 pt-3" style={{ background: "#fff" }}>
                        <div className="form-group mb-3">
                            <Field
                                name={ORDER_V2_KEYS.payment_amount_modal}
                                component={InputVertical}
                                type="number"
                                label={formatMessage({ defaultMessage: 'Số tiền' })}
                                placeholder={formatMessage({ defaultMessage: 'Nhập số tiền' })}
                                required
                                min="0"
                                step="1000"
                                disabled={isEditMode}
                                customFeedbackLabel={' '}
                                style={{ marginBottom: 0 }}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="col-form-label" style={{ fontSize: '12px' }}>
                                {formatMessage({ defaultMessage: 'Ngày thanh toán' })}
                            </label>
                            <DatePicker
                                disabled={isEditMode ? false : !isCashMethod}
                                className="date-reserve-options w-100"
                                format="dd/MM/yyyy HH:mm"
                                placeholder={formatMessage({ defaultMessage: 'Chọn ngày thanh toán' })}
                                placement="bottomStart"
                                disabledDate={disabledFutureDate}
                                cleanable={false}
                                value={values[ORDER_V2_KEYS.payment_date_modal] ? new Date(values[ORDER_V2_KEYS.payment_date_modal] * 1000) : null}
                                onChange={(value) => {
                                    if (!!value) {
                                        if (dayjs(value).unix() < dayjs(values[ORDER_V2_KEYS.order_at]).unix()) {
                                            addToast(formatMessage({ defaultMessage: 'Thời gian thanh toán phải lớn hơn ngày phát sinh đơn' }), { appearance: 'error' });
                                            return;
                                        }
                                    }
                                    setFieldValue(ORDER_V2_KEYS.payment_date_modal, value ? dayjs(value).unix() : null);
                                }}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                    today: formatMessage({ defaultMessage: "Hôm nay" }),
                                    yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                    hours: formatMessage({ defaultMessage: "Giờ" }),
                                    minutes: formatMessage({ defaultMessage: "Phút" }),
                                    seconds: formatMessage({ defaultMessage: "Giây" }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                        </div>

                        <div className="form-group mb-3">
                            <label className="col-form-label" style={{ fontSize: '12px' }}>
                                {formatMessage({ defaultMessage: 'Ảnh giao dịch' })}
                            </label>
                            <div>
                                <FileUpload
                                    accept=".png, .jpg, .jpeg, .pdf"
                                    isSingle={true}
                                    onChooseFile={(files) => {
                                        if (files && files.length > 0) {
                                            const file = files[0];
                                            setTransactionImageData({
                                                id: `payment_image_${Date.now()}`,
                                                file: file,
                                                refFile: file,
                                                name: file?.name
                                            });
                                        }
                                    }}
                                    onUploadSuccess={(dataAsset, id) => {
                                        if (dataAsset?.source) {
                                            setTransactionImageData(prev => ({
                                                ...prev,
                                                source: dataAsset.source,
                                                id: id || dataAsset.id || prev?.id || `payment_image_${Date.now()}`,
                                                ...dataAsset
                                            }));
                                        }
                                    }}
                                    onRemove={() => {
                                        setTransactionImageData(null);
                                    }}
                                    data={transactionImageData || null}
                                    allowRemove={!!transactionImageData}
                                    required={false}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="form-group mb-0" style={{ marginTop: '8px', paddingLeft: '10px' }}>
                    <div className="form-check">
                        <input
                            disabled={!isCashMethod || isEditMode}
                            className="form-check-input"
                            type="checkbox"
                            id="confirmPayment"
                            checked={isConfirmed}
                            onChange={(e) => setIsConfirmed(e.target.checked)}
                        />
                        <label className="form-check-label" htmlFor="confirmPayment" style={{ fontSize: '12px', marginLeft: '4px' }}>
                            {formatMessage({ defaultMessage: 'Xác nhận giao dịch đã thanh toán' })}
                        </label>
                    </div>
                </div>
            </Modal.Body>
            <Modal.Footer style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'flex-end', padding: '16px 24px' }}>
                <button
                    type="button"
                    className="btn btn-light btn-elevate mr-3"
                    onClick={handleClose}
                    style={{ minWidth: '100px' }}
                >
                    {formatMessage({ defaultMessage: 'Quay lại' })}
                </button>
                <button
                    type="button"
                    className="btn btn-primary btn-elevate"
                    onClick={handleSave}
                    style={{ minWidth: '100px', backgroundColor: '#ff6b35', borderColor: '#ff6b35' }}
                >
                    {formatMessage({ defaultMessage: 'Lưu lại' })}
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default ModalAddPayment;

