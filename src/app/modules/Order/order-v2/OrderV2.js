import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import React, { useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import mutate_saveManualOrder from '../../../../graphql/mutate_saveManualOrder';
import LoadingDialog from '../../Products/product-new/LoadingDialog';
import { useOrderContext } from './OrderV2Context';
import { get_createOrder_customer, get_createOrder_order_info, get_createOrder_order_items, get_createOrder_order_promotion, get_createOrder_package_data, get_createOrder_payment_transactions } from './helpers';
import SectionInfoCustomer from './sections/section-info-customer/SectionInfoCustomer';
import SectionInfoOrderV2 from './sections/section-info-order';
import SectionInfoProductV2 from './sections/section-info-product';
import SectionInfoTransportV2 from './sections/section-info-transport';
import TransportInfoDisplay from './sections/section-info-transport/TransportInfoDisplay';
import useOrderV2 from './useOrderV2';
import { VALIDATE_INVENTORY } from './useSchema';
import { useOrderScript } from './OrderV2Script';
import SectionStatus from './sections/section-info-order/SectionStatus';
import { SOURCE } from '../source';
import { customer_unit, key_voucher_order, key_voucher_product, loyalty_redeem, customer_recipient_address, ORDER_V2_KEYS } from './scripts';
import { check_permission_edit_order_with_pack_status } from '../OrderUIHelpers';
import RightBarDetail from './detail/RightBarDetail';
import PaymentSection from './sections/seciton-info-payment/PaymentSection';
import ViewFooterAction from './detail/ViewFooterAction';

const OrderV2 = ({ initValues, loading, action = "create", isCopyMode = false, isAfterSale = false }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const history = useHistory();
    // const location = useLocation()
    // const params = queryString.parse(useLocation().search.slice(1, 100000));
    const user = useSelector(state => state.auth.user)
    const { orderSchema, isAutoRouting, variantsOrder, variantsGift, loadingUploadFile, transportUnit, setIsRecalculateCod } = useOrderContext()
    const { pre_check_createOrder, verifyPromotion, clearLogistic } = useOrderV2()
    const { scripts } = useOrderScript()
    const [mutateSaveManualOrder, { loading: loadingSaveManualOrder }] = useMutation(mutate_saveManualOrder);
 
    const items = [...variantsOrder, ...variantsGift];

    const isView = scripts?.is_view;
    const order_id = initValues?.order_id;

    const createOrder = async (values, setFieldValue, isConfirm = false) => {
        try {
            const customer_address = await get_createOrder_customer(values)
            const package_data = get_createOrder_package_data(values, transportUnit, isCopyMode)
            const order_info = get_createOrder_order_info(values, transportUnit, isAutoRouting, user, isCopyMode, isAfterSale)
            const order_items = get_createOrder_order_items(values, isAutoRouting, items, isCopyMode)
            const order_promotion = get_createOrder_order_promotion(values, order_items?.order_items)
            const payment_transactions = get_createOrder_payment_transactions(values)

            const bodyCreateOrderManual = {
                ...(isConfirm ? {
                    need_confirmed: 1
                } : {}),
                ...customer_address,
                ...package_data,
                ...order_info,
                ...order_items,
                ...order_promotion,
                ...payment_transactions,
                ...(values['source'] ? { source: values['source'] } : {})
            };
            // return;

            if (isCopyMode && bodyCreateOrderManual.order_id) {
                delete bodyCreateOrderManual.order_id;
            }
            const { data } = await mutateSaveManualOrder({
                variables: bodyCreateOrderManual
            });

            if (data?.saveManualOrder?.success) {
                let url = `/orders/${data?.saveManualOrder?.order_id}`
                if (isConfirm)
                    addToast(formatMessage({ defaultMessage: 'Chốt đơn thành công' }), { appearance: "success" });
                else
                    addToast(formatMessage({ defaultMessage: '{action} đơn thành công' }, { action: isCopyMode ? "Sao chép" : (action == "create" ? "Tạo" : "Sửa") }), { appearance: "success" });
                history.push(url);
            } else {
                if (isConfirm)
                    addToast(data?.saveManualOrder?.message || formatMessage({ defaultMessage: 'Chốt đơn thất bại' }), { appearance: "error" });
                else
                    addToast(data?.saveManualOrder?.message || formatMessage({ defaultMessage: '{action} đơn thất bại' }, { action: isCopyMode ? "Sao chép" : (action == "create" ? "Tạo" : "Sửa") }), { appearance: "error" });
                if (!!data?.saveManualOrder?.promotion_vouchers) {
                    const promotion_vouchers = data?.saveManualOrder?.promotion_vouchers
                    const _vo = values[key_voucher_order];
                    const vo = promotion_vouchers?.find(_ => _?.id == _vo?.id)
                    if (!!vo) {
                        setFieldValue(key_voucher_order, { ...vo, discount_price: _vo?.discount_price })
                    }
                    const _vp = values[key_voucher_product];
                    const vp = promotion_vouchers?.find(_ => _?.id == _vp?.id)
                    if (!!vp) {
                        setFieldValue(key_voucher_product, { ...vp, discount_price: _vp?.discount_price })
                    }
                }
            }
        } catch (e) {
            console.log(e);
            if (isConfirm)
                addToast(formatMessage({ defaultMessage: 'Chốt đơn thất bại.' }), { appearance: "error" });
            else
                addToast(formatMessage({ defaultMessage: '{action} đơn thất bại' }, { action: isCopyMode ? "Sao chép" : (action == "create" ? "Tạo" : "Sửa") }), { appearance: "error" });
        }
    }

    const onSubmit = async (validateForm, handleSubmit, values, setFieldValue, isConfirm) => {
        const errors = await validateForm(values);
        console.log({ errors })
        let check = pre_check_createOrder(values, transportUnit, items?.length, variantsOrder, loadingUploadFile)
        if (!check) return;
        const _errors = Object.values(errors).filter(e => e != VALIDATE_INVENTORY)
        if (_errors.length > 0) {
            handleSubmit();
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
            return;
        }
        setFieldValue('__changed__', false)
        createOrder(values, setFieldValue, isConfirm)
    }

    const onSelectedCustomer = (customer, values, setFieldValue) => {
        if (scripts.enable) {
            verifyPromotion(
                variantsOrder,
                setFieldValue,
                {
                    ...values,
                    [customer_unit]: customer
                },
                values[key_voucher_product],
                values[key_voucher_order],
            ).then(() => {
                setIsRecalculateCod(true)
            })
        }
        clearLogistic(setFieldValue, values)
    }

    const onClearCustomer = (values, setFieldValue) => {
        setFieldValue(customer_unit, null);
        setFieldValue(customer_recipient_address, null)
        setFieldValue(loyalty_redeem, null)
        if (scripts.enable) {
            verifyPromotion(
                variantsOrder,
                setFieldValue,
                {
                    ...values,
                    [customer_unit]: null
                },
                values[key_voucher_product],
                values[key_voucher_order],
            ).then(() => {
                setIsRecalculateCod(true)
            })
        }
        clearLogistic(setFieldValue, values)
    }

    return (
        <Formik
            initialValues={initValues}
            validationSchema={Yup.object().shape(orderSchema)}
            enableReinitialize
        >
            {({ validateForm, handleSubmit, values, setFieldValue }) => {
                const changed = values['__changed__'];
                return (<>
                    <LoadingDialog show={loadingSaveManualOrder || !!loading} />
                    {!isView && (
                        <RouterPrompt
                            when={changed}
                            title={formatMessage({ defaultMessage: 'Bạn đang tạo đơn hàng. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                            cancelText={formatMessage({ defaultMessage: 'Không' })}
                            okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                            onOK={() => true}
                            onCancel={() => false}
                        />
                    )}
                    <div className='' style={{ display: "grid", gridTemplateColumns: "9fr 3fr", gap: "16px", gridGap: "16px" }}>
                        <div className='d-flex flex-column'>
                            {(scripts.edit || isView) && <SectionStatus />}
                            <SectionInfoCustomer
                                onSelectedCustomer={onSelectedCustomer}
                                onClearCustomer={onClearCustomer}
                                disableCustomerUnit={scripts[customer_unit].disable}
                                disableCustomerRecipientAddress={scripts[customer_recipient_address].disable}
                            />
                            <SectionInfoProductV2 />
                            <PaymentSection action={action}/>
                            {isView ? (
                                <TransportInfoDisplay />
                            ) : (
                                <SectionInfoTransportV2 />
                            )}
                        </div>
                        <div >
                            {isView ? (
                                <RightBarDetail />
                            ) : (
                                <SectionInfoOrderV2 />
                            )}
                        </div>
                    </div>
                    {!isView && (
                        <div className='d-flex justify-content-end pr-20 py-5 w-100' style={{ borderTop: "1px solid #C4C4C4" }}>
                            <button
                                className="btn btn-secondary ml-4"
                                role="button"
                                type="submit"
                                style={{ width: 150 }}
                                onClick={() => history.push(`/orders/list?list_source=${SOURCE.MANUAL}`)}
                            >
                                {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                            </button>
                            {(!scripts?.edit || check_permission_edit_order_with_pack_status(user, scripts?.pack_status)) &&
                                <button
                                    className="btn border-primary text-primary ml-4"
                                    role="button"
                                    type="submit"
                                    style={{ width: 150 }}
                                    onClick={() => {
                                        onSubmit(validateForm, handleSubmit, values, setFieldValue, false)
                                    }}
                                >
                                    {scripts.edit ? formatMessage({ defaultMessage: 'Lưu lại' }) : formatMessage({ defaultMessage: "Lưu nháp" })}
                                </button>}
                            <AuthorizationWrapper keys={['confirm_order']}>
                                {scripts.show_button_confirm &&
                                    <button
                                        className="btn btn-primary ml-4"
                                        role="button"
                                        type="submit"
                                        style={{ width: 150 }}
                                        onClick={() => {
                                            onSubmit(validateForm, handleSubmit, values, setFieldValue, true)
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: 'Lưu & chốt đơn' })}
                                    </button>}
                            </AuthorizationWrapper>
                        </div>
                    )}
                    {isView && <ViewFooterAction 
                        order_id={order_id}
                    />}
                </>)
            }}
        </Formik>
    )
}

export default OrderV2