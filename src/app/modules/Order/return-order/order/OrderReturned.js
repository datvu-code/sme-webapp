import { useMutation } from '@apollo/client';
import { Formik, useFormikContext } from 'formik';
import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import { RouterPrompt } from '../../../../../components/RouterPrompt';
import mutate_saveReturnOrder from '../../../../../graphql/mutate_saveReturnOrder';
import { useClickOutside } from '../../../../../hooks/useClickOutside';
import { ExpandIcon } from '../../order-v2/Icon';
import { customer_recipient_address, customer_unit } from '../../order-v2/scripts';
import SectionInfoCustomer from '../../order-v2/sections/section-info-customer/SectionInfoCustomer';
import { SOURCE } from '../../source';
import { checkHasPermission, get_createReturnedOrder_order_info, get_createReturnedOrder_order_items, get_createReturnedOrder_logistic_provider, pre_check_createReturnedOrder } from './order-returned-helper';
import { useOrderReturnedContext } from './OrderReturnedContext';
import { useOrderReturnedScript } from './OrderReturnedScript';
import InfoCheckoutUnit from './section-info-general/InfoCheckoutUnit';
import InfoGeneralUnit from './section-info-general/InfoGeneralUnit';
import SectionInfoOrderReturned from './section-info-order-returned';
import SectionInfoProductOrderReturned from './section-info-product';
import SectionInfoRefund from './section-info-refund';
import SectionInfoTransport from './section-info-transport';
import { get_createOrder_customer } from '../../order-v2/helpers';
import { ORDER_RETURNED_SCRIPT } from './order-returned-script';
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useHistory } from 'react-router-dom';
import SectionStatus from './section-status';
import { useSelector } from 'react-redux';
import useOrderReturnedSchema from './useOrderReturnedSchema';
const OrderReturned = ({ initValues, loading, action = "create" }) => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { orderReturnedSchema } = useOrderReturnedContext()
    const { clearLogistic } = useOrderReturnedSchema()

    const onClearCustomer = (values, setFieldValue) => {
        setFieldValue(customer_unit, null);
        setFieldValue(customer_recipient_address, null)
        clearLogistic(setFieldValue, values)
    }

    const onSelectedCustomer = (customer, values, setFieldValue) => {
        clearLogistic(setFieldValue, values)
    }

    return (
        <Formik
            initialValues={initValues}
            validationSchema={Yup.object().shape(orderReturnedSchema)}
            enableReinitialize
        >
            {({ values }) => {
                const changed = values['__changed__'];
                return (<>
                    <RouterPrompt
                        when={changed}
                        title={formatMessage({ defaultMessage: 'Bạn đang tạo đơn hoàn. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                        cancelText={formatMessage({ defaultMessage: 'Không' })}
                        okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                        onOK={() => true}
                        onCancel={() => false}
                    />
                    <div className='' style={{ display: "grid", gridTemplateColumns: "8fr 4fr", gap: "16px", gridGap: "16px" }}>
                        <div className='d-flex flex-column'>
                            {scripts.isEdit && <SectionStatus />}
                            <SectionInfoOrderReturned />
                            {(!values.loadingDetail && !!values[ORDER_RETURNED_SCRIPT.order_id]) ?
                                <>
                                    <SectionInfoCustomer
                                        inReturned={true}
                                        onSelectedCustomer={onSelectedCustomer}
                                        onClearCustomer={onClearCustomer}
                                        disableCustomerUnit={scripts[customer_unit].disable}
                                        disableCustomerRecipientAddress={scripts[customer_recipient_address].disable}
                                    />
                                    <SectionInfoProductOrderReturned />
                                    {/* <SectionInfoRefund /> */}
                                    <SectionInfoTransport />
                                </>
                                : <></>
                            }
                        </div>
                        <div className=''>
                            <InfoGeneralUnit />
                            <InfoCheckoutUnit />
                        </div>
                    </div>
                    <FooterAction loading={loading} />
                </>)
            }}
        </Formik>
    )
}

const FooterAction = ({ loading }) => {
    const [toggle, setToggle] = useState(false)
    const ref = useClickOutside(() => setToggle(false));
    const { scripts } = useOrderReturnedScript()
    const user = useSelector((state) => state.auth.user);
    const history = useHistory()
    const { variantsOrder, variantsGift } = useOrderReturnedContext()
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const { values, validateForm, handleSubmit, setFieldValue } = useFormikContext()
    const isEdit = !!scripts.isEdit
    const items = [...variantsOrder, ...variantsGift]
    const [mutateSaveReturnOrder, { loading: loadingSaveReturnOrder }] = useMutation(mutate_saveReturnOrder);

    const saveReturnedOrder = async (values, items, isConfirm = false, isApprove = false) => {
        const customer_address = await get_createOrder_customer(values)
        const order_info = get_createReturnedOrder_order_info(values)
        const order_items = !!values[ORDER_RETURNED_SCRIPT.order_id] ? get_createReturnedOrder_order_items(values, items) : {}
        const logistic_provider = get_createReturnedOrder_logistic_provider(values)

        const bodyCreateReturnedOrder = {
            ...(isConfirm ? {
                need_confirmed: 1
            } : {}),
            ...(isApprove ? {
                need_approved: 1
            } : {}),
            ...customer_address,
            ...order_info,
            ...order_items,
            ...logistic_provider
        };

        // console.log(bodyCreateReturnedOrder);
        // return;
        const { data } = await mutateSaveReturnOrder({
            variables: bodyCreateReturnedOrder
        });
        const isEdit = !!values?.id
        if (data?.saveReturnOrder?.success) {
            addToast(formatMessage({ defaultMessage: '{type}{action} đơn hoàn thành công' }, { type: isEdit ? 'Cập nhật' : 'Tạo', action: isConfirm ? ' và xác nhận' : isApprove ? ' và duyệt' : '' }), { appearance: 'success' })
            history.push(`/orders/detail-return-order/${data?.saveReturnOrder?.return_order_id}`)
        } else {
            addToast(data?.saveReturnOrder?.message, { appearance: 'error' })
        }
    }

    const onSubmit = async (validateForm, handleSubmit, values, setFieldValue, items, isConfirm, isApprove) => {
        let hasPermission = ''
        if (!isConfirm && !isApprove) {
            if (isEdit)
                hasPermission = checkHasPermission(user, ['order_return_edit']) ? "" : formatMessage({ defaultMessage: "Bạn cần được phân quyền Sửa đơn hoàn để thực hiện hành động này" })
            else
                hasPermission = checkHasPermission(user, ['order_return_create']) ? "" : formatMessage({ defaultMessage: "Bạn cần được phân quyền Tạo đơn hoàn để thực hiện hành động này" })
        }
        else if (isConfirm) {
            hasPermission = checkHasPermission(user, ['order_return_confirm']) ? "" : formatMessage({ defaultMessage: "Bạn cần được phân quyền Xác nhận đơn hoàn để thực hiện hành động này" })
        }
        else if (isApprove) {
            hasPermission = checkHasPermission(user, ['order_return_approve']) ? "" : formatMessage({ defaultMessage: "Bạn cần được phân quyền Duyệt đơn hoàn để thực hiện hành động này" })
        }
        if (!!hasPermission) {
            addToast(hasPermission, { appearance: 'error' })
            return;
        }
        if ((isConfirm || isApprove) && !values[ORDER_RETURNED_SCRIPT.order_id]) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng phát sinh trước để xác định sản phẩm và số tiền cần hoàn. Bạn không thể Xác nhận đơn hoặc Duyệt khi chưa chọn đơn hàng.' }), { appearance: 'error' })
            return;
        }
        const errors = await validateForm(values);
        console.log({ errors, items })
        let failed = pre_check_createReturnedOrder(values, items)
        if (!!failed) {
            addToast(failed, { appearance: 'error' })
            return;
        }
        const _errors = Object.values(errors)
        if (_errors.length > 0) {
            handleSubmit();
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
            return;
        }
        setFieldValue('__changed__', false)
        saveReturnedOrder(values, items, isConfirm, isApprove)
    }

    return <div className='d-flex justify-content-end pr-20 py-5 w-100' style={{ borderTop: "1px solid #C4C4C4" }}>
        <LoadingDialog show={loadingSaveReturnOrder || !!loading || values.loadingDetail || values.loadingProduct} />
        <button
            className="btn btn-secondary mr-4"
            role="button"
            type="submit"
            style={{ width: 150 }}
            onClick={() => history.push(`/orders/list?list_source=${SOURCE.MANUAL}`)}
        >
            {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
        </button>
        <div className="row mx-0" style={{ position: "relative" }}>
            {!scripts.check_disable_btn_save && <button
                className="btn btn-primary mr-1"
                role="button"
                type="submit"
                style={{ width: 150 }}
                onClick={() => {
                    onSubmit(validateForm, handleSubmit, values, setFieldValue, items, false, false)
                }}
            >
                {!isEdit ? formatMessage({ defaultMessage: 'Tạo đơn' }) : formatMessage({ defaultMessage: "Cập nhật" })}
            </button>}
            {(!scripts.check_disable_btn_save_and_approve || !scripts.check_disable_btn_save_and_confirm) && <button
                ref={ref}
                className="btn btn-primary"
                onClick={() => { if (!toggle) setToggle(true) }}
                style={{ borderRadius: 6, width: 44 }}>
                <ExpandIcon />
            </button>}
            {toggle && (!scripts.check_disable_btn_save_and_approve || !scripts.check_disable_btn_save_and_confirm) &&
                <div
                    ref={ref}
                    style={{
                        position: "absolute",
                        background: "#fff",
                        width: 196,
                        left: "0px",
                        padding: "10px 1rem",
                        top: "-86px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        boxShadow: "0px 3px 8px #00000018"
                    }}>
                    {!scripts.check_disable_btn_save_and_confirm && <div
                        className='py-2'
                        onClick={() => {
                            setToggle(false)
                            onSubmit(validateForm, handleSubmit, values, setFieldValue, items, true, false)
                        }}>{!isEdit ? formatMessage({ defaultMessage: 'Tạo & Xác nhận đơn' }) : formatMessage({ defaultMessage: 'Cập nhật & Xác nhận đơn' })}</div>}
                    {!scripts.check_disable_btn_save_and_approve && <div
                        className='py-2'
                        onClick={() => {
                            setToggle(false)
                            onSubmit(validateForm, handleSubmit, values, setFieldValue, items, false, true)
                        }}>{!isEdit ? formatMessage({ defaultMessage: 'Tạo & Duyệt đơn' }) : formatMessage({ defaultMessage: 'Cập nhật & Duyệt đơn' })}</div>}
                </div>}
        </div>
    </div>
}

export default OrderReturned