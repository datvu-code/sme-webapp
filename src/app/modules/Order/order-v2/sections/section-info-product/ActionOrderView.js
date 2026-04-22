import React, { useState, useMemo, useCallback } from 'react'
import { Dropdown } from 'react-bootstrap'
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper'
import { useIntl } from 'react-intl';
import { useOrderScript } from '../../OrderV2Script';
import { useMutation } from '@apollo/client';
import mutate_coAutoSelectSmeWarehouseByPackage from '../../../../../../graphql/mutate_coAutoSelectSmeWarehouseByPackage';
import { useToasts } from 'react-toast-notifications';
import { SelectWarehouseModal } from '../../../order-detail/SelectWarehouseModal';
import { useFormikContext } from 'formik';
import { useOrderContext } from '../../OrderV2Context';
import { ORDER_V2_KEYS } from '../../scripts';
import { useSelector } from 'react-redux';
import ModalAddGift from '../../../dialog/ModalAddGift';
import mutate_orderCancelProviderOutbound from '../../../../../../graphql/mutate_orderCancelProviderOutbound';
import mutate_recreateProviderOutbound from '../../../../../../graphql/mutate_recreateProviderOutbound';


const ActionOrderView = ({ disableAddGift }) => {
    const { values } = useFormikContext();
    const { optionsSmeWarehouse } = useOrderContext();
    const { package_id, order_id, current_logistic, pack_status } = values;
    const { addToast } = useToasts()
    const { formatMessage } = useIntl()
    const { scripts } = useOrderScript()
    const [showModalSelectWh, setShowModalSelectWh] = useState(false);
    const [modalAddGift, setModalAddGift] = useState(false)

    const user = useSelector((state) => state.auth.user)

    const activeActionChangeWarehouse = !!scripts.action_change_warehouse
    const activeActionAutoRouting = !!scripts.action_auto_routing
    const activeActionCancelOutbound = !!scripts.action_cancel_outbound
    const activeActionRecreateOutbound = !!scripts.action_recreate_outbound

    const [orderCancelProviderOutbound, { loading: loadingOrderCancelProviderOutbound }] = useMutation(mutate_orderCancelProviderOutbound, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail']
    });

    const [recreateProviderOutbound, { loading: loadingRecreate }] = useMutation(mutate_recreateProviderOutbound, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail']
    });

    const hasAnyAction = useMemo(() =>
        !disableAddGift ||
        activeActionChangeWarehouse ||
        activeActionAutoRouting || activeActionCancelOutbound || activeActionRecreateOutbound
        , [ user, pack_status, disableAddGift, activeActionChangeWarehouse, activeActionAutoRouting, activeActionCancelOutbound, activeActionRecreateOutbound]);

    const [onAutoSelectSmeWarehouseByPackage, { loading: loadingAutoSelectSmeWarehouseByPackage }] = useMutation(mutate_coAutoSelectSmeWarehouseByPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail'],
        onCompleted: (data) => {
            if (data?.coAutoSelectSmeWarehouseByPackage?.success) {
                addToast(data?.coAutoSelectSmeWarehouseByPackage?.message || formatMessage({ defaultMessage: "Điều phối đơn hàng thành công" }), { appearance: "success" })
            } else {
                addToast(data?.coAutoSelectSmeWarehouseByPackage?.message || formatMessage({ defaultMessage: "Điều phối đơn hàng thất bại" }), { appearance: "error" })
            }
        },
        onError: (error) => {
            addToast(formatMessage({ defaultMessage: "Điều phối đơn hàng thất bại." }), { appearance: "error" })
        }
    })

    

    const onCancelProviderOutbound = useCallback(
        async () => {
            try {
                const { data } = await orderCancelProviderOutbound({
                    variables: {
                        order_id,
                        package_id
                    }
                });

                if (data?.orderCancelProviderOutbound?.success) {
                    addToast(formatMessage({ defaultMessage: "Huỷ OR thành công" }), { appearance: 'success' })
                } else {
                    addToast(data?.orderCancelProviderOutbound?.message || formatMessage({ defaultMessage: "Huỷ OR thất bại" }), { appearance: 'error' })
                }
            } catch (error) {
                addToast(formatMessage({ defaultMessage: "Huỷ OR thất bại" }), { appearance: "error" });
            }
        }, [order_id, package_id]
    );

    const onRecreateOutbound = useCallback(
        async () => {
            try {
                const { data } = await recreateProviderOutbound({
                    variables: {
                        order_id,
                        package_id
                    }
                });
                if (data?.recreateProviderOutbound?.success) {
                    addToast(formatMessage({ defaultMessage: "Đẩy lại đơn thành công" }), { appearance: 'success' })
                } else {
                    addToast(data?.recreateProviderOutbound?.message || formatMessage({ defaultMessage: "Đẩy lại đơn thất bại" }), { appearance: 'error' })
                }
            } catch (error) {
                addToast(formatMessage({ defaultMessage: "Đẩy lại đơn thất bại" }), { appearance: "error" });
            }
        }, [order_id, package_id]
    );
    return (
        <>
            <Dropdown drop='down'>
                <Dropdown.Toggle className='btn-primary' disabled={!hasAnyAction}>
                    {formatMessage({ defaultMessage: "Thao tác" })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                    {!disableAddGift && (
                        <AuthorizationWrapper keys={['order_detail_add_gift']}>
                            <Dropdown.Item onClick={() => setModalAddGift(true)}>
                                {formatMessage({ defaultMessage: "Thêm quà tặng" })}
                            </Dropdown.Item>
                        </AuthorizationWrapper>
                    )}
                    {activeActionChangeWarehouse && (
                        <AuthorizationWrapper keys={['order_detail_change_warehouse']}>
                            <Dropdown.Item onClick={() => setShowModalSelectWh(true)}>
                                {formatMessage({ defaultMessage: "Đổi kho" })}
                            </Dropdown.Item>
                        </AuthorizationWrapper>
                    )}
                    {activeActionAutoRouting && (
                        <AuthorizationWrapper keys={['order_detail_auto_select_sme_warehouse']}>
                            <Dropdown.Item
                                onClick={() => onAutoSelectSmeWarehouseByPackage({
                                    variables: { package_id }
                                })}
                                disabled={loadingAutoSelectSmeWarehouseByPackage}
                            >
                                {formatMessage({ defaultMessage: "Điều phối đơn" })}
                            </Dropdown.Item>
                        </AuthorizationWrapper>
                    )}
                    {activeActionCancelOutbound && (
                        <AuthorizationWrapper keys={['order_detail_provider_outbound_cancel']}>
                            <Dropdown.Item
                                disabled={loadingOrderCancelProviderOutbound}
                                onClick={onCancelProviderOutbound}
                            >
                                {formatMessage({ defaultMessage: "Huỷ OR" })}
                            </Dropdown.Item>
                        </AuthorizationWrapper>
                    )}
                    {activeActionRecreateOutbound && (
                        <AuthorizationWrapper keys={['order_detail_provider_outbound_recreate']}>
                            <Dropdown.Item
                                disabled={loadingRecreate}
                                onClick={onRecreateOutbound}
                            >
                                {formatMessage({ defaultMessage: "Đẩy lại đơn" })}
                            </Dropdown.Item>

                        </AuthorizationWrapper>
                    )}
                </Dropdown.Menu>
            </Dropdown>
            {showModalSelectWh && <SelectWarehouseModal
                show={showModalSelectWh}
                onHide={() => setShowModalSelectWh(false)}
                orderId={order_id}
                currentWHid={current_logistic?.sme_warehouse_id}
                smeWarehouses={optionsSmeWarehouse}
                package_id={package_id}
                setMessageSelectSmeWarehouseByPackage={() => { }}
            />}
            {modalAddGift && <ModalAddGift show={modalAddGift}
                onHide={() => { setModalAddGift(false) }}
                smeWarehouseOrder={values[ORDER_V2_KEYS.order_package]}
            />}
        </>
    )
}

export default ActionOrderView