import React, { useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { useOrderScript } from '../OrderV2Script';
import { SOURCE } from '../../source';
import { useMutation } from '@apollo/client';
import mutate_CoApproveOrder from '../../../../../graphql/mutate_CoApproveOrder';
import mutate_coConfirmOrders from '../../../../../graphql/mutate_coConfirmOrders';
import { check_permission_edit_order_with_pack_status } from '../../OrderUIHelpers';
import { useSelector } from 'react-redux';
import { useFormikContext } from 'formik';

const ViewFooterAction = ({ order_id }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const { scripts } = useOrderScript()
    const { values } = useFormikContext();
    const user = useSelector((state) => state.auth.user)

    const { pack_status, source } = values;
    const [mutateApproveOrder] = useMutation(mutate_CoApproveOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail'],
    });
    const [confirmOrders] = useMutation(mutate_coConfirmOrders, { 
        awaitRefetchQueries: true, 
        refetchQueries: ['findOrderDetail'] 
    })

    const { show_link } = scripts;
    const isManual = source === SOURCE.MANUAL
    const isWeb = source === SOURCE.WEB
    const isSocial = source === SOURCE.SOCIAL

    const onApprovedManualOrder = useCallback(async (idOrder) => {
        try {
            let { data } = await mutateApproveOrder({
                variables: {
                    list_order_id: [idOrder]
                }
            })
            if (!data?.CoApproveOrder?.total_success)
                addToast(data?.CoApproveOrder?.message || formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại.' }), { appearance: 'error' });
            else addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thành công.' }), { appearance: 'success' });
        } catch (error) {
            console.log(error);
            addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại!' }), { appearance: "error" });
        }
    }, []);

    const onConfirmOrder = useCallback(async (idOrder) => {
        try {
            let { data } = await confirmOrders({
                variables: {
                    list_order_id: [idOrder]
                }
            })
            if (!data?.coConfirmOrders?.success)
                addToast(data?.coConfirmOrders?.message || formatMessage({ defaultMessage: 'Chốt đơn hàng thất bại.' }), { appearance: 'error' });
            else addToast(formatMessage({ defaultMessage: 'Chốt đơn hàng thành công.' }), { appearance: 'success' });
        } catch (error) {
            console.log(error);
            addToast(formatMessage({ defaultMessage: 'Chốt đơn hàng thất bại!' }), { appearance: "error" });
        }
    }, []);

    const handleEditOrder = (e) => {
        e.preventDefault();
        if (show_link) {
            addToast(formatMessage({ defaultMessage: 'Đơn hàng có sản phẩm sàn chưa được liên kết với sản phẩm kho. Vui lòng vào màn chi tiết đơn để cập nhật' }), { appearance: 'error' })
        } else {
            if (isManual)
                window.open(`/order-sales-person/manual/${order_id}`, '_blank')
            else
                window.open(`/orders/edit/${order_id}`, '_blank')
        }
    }

    const activeActionEditOrder = (isWeb || isSocial || isManual) && 
        (pack_status === null || pack_status === "pending" || pack_status === "packing" || pack_status === "packed" || pack_status === 'draft')

    return (
        <div className='d-flex justify-content-end py-5 w-100' style={{ borderTop: "1px solid #C4C4C4" }}>
            <AuthorizationWrapper keys={['edit_order']}>
                {activeActionEditOrder && check_permission_edit_order_with_pack_status(user, pack_status) && (
                    <button
                        className="btn btn-primary ml-4"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={handleEditOrder}
                    >
                        {formatMessage({ defaultMessage: 'Sửa đơn hàng' })}
                    </button>
                )}
            </AuthorizationWrapper>
            <AuthorizationWrapper keys={['confirm_order']}>
                {pack_status === 'draft' && <button
                    className="btn btn-primary ml-4"
                    role="button"
                    type="submit"
                    style={{ width: 150 }}
                    onClick={() => onConfirmOrder(order_id)}
                >
                    {formatMessage({ defaultMessage: 'Chốt đơn' })}
                </button>}
            </AuthorizationWrapper>
            <AuthorizationWrapper keys={['order_list_approve_order']}>
                {pack_status === null &&
                    source !== SOURCE.PLATFORM &&
                    <button
                        className="btn btn-primary ml-4"
                        role="button"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={() => onApprovedManualOrder(order_id)}
                    >
                        {formatMessage({ defaultMessage: 'Duyệt đơn' })}
                    </button>}
            </AuthorizationWrapper>
        </div>
    )
}

export default ViewFooterAction

