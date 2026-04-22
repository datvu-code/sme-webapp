import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { customer_recipient_address, customer_unit } from '../../order-v2/scripts';
import { get_init_section_info_general, get_init_section_info_order_returned, get_init_section_info_product, get_init_section_info_refund, get_init_section_info_transport, get_init_warehouse_store_and_channel } from '../order/order-returned-init';
import { get_init_section_info_customer } from '../../order-v2/init';
import OrderReturned from '../order/OrderReturned';
import { useOrderReturnedContext } from '../order/OrderReturnedContext';

const Edit = ({ detail, loading }) => {
    const { setOrderDetail, getSmeWarehouse, dataStore, getShippingUnit, setVariantsGift, setVariantsOrder } = useOrderReturnedContext()
    const user = useSelector(state => state.auth.user)
    const [infoCustomer, setInfoCustomer] = useState({
        [customer_unit]: {},
        [customer_recipient_address]: {}
    });

    const sectionInfoOrderReturned = useMemo(() => {
        if (!!detail) {
            const __ = get_init_section_info_order_returned(detail)
            setOrderDetail(detail?.order)
            return __
        }
        return {}
    }, [detail])

    const [sectionInfoGeneral, setSectionInfoGeneral] = useState({})
    useEffect(() => {
        if (!!detail) {
            get_init_section_info_general(detail, user).then(data => {
                setSectionInfoGeneral(data)
            });
        }
    }, [detail, user])

    const sectionInfoRefund = useMemo(() => {
        if (!!detail) {
            return get_init_section_info_refund(detail)
        }
        return {}
    }, [detail])

    const [sectionInfoProduct1, setSectionInfoProduct1] = useState({})
    useEffect(() => {
        if (!!detail) {
            get_init_warehouse_store_and_channel(detail, dataStore, getSmeWarehouse).
                then(data => {
                    setSectionInfoProduct1(data)
                });
        }
    }, [detail, dataStore])
    const [sectionInfoTransport, setSectionInfoTransport] = useState({})

    const [sectionInfoProduct, setSectionInfoProduct] = useState({})
    useEffect(() => {
        if (!!detail) {
            get_init_section_info_customer(detail).then(_customerData => {
                setInfoCustomer(_customerData)
            })
            get_init_section_info_transport(detail, getShippingUnit).then(data => {
                setSectionInfoTransport(data)
            });
            get_init_section_info_product(detail).then(({ _itemValues, _variantsGift, _variantsOrder }) => {
                setSectionInfoProduct(_itemValues);
                setVariantsGift(_variantsGift)
                setVariantsOrder(_variantsOrder)
            });
        }
    }, [detail])

    return (
        <OrderReturned
            initValues={{
                ...infoCustomer,
                ...sectionInfoOrderReturned,
                ...sectionInfoGeneral,
                ...sectionInfoRefund,
                ...sectionInfoProduct,
                ...sectionInfoTransport,
                ...sectionInfoProduct1
            }} loading={loading}
        />
    )
}

export default Edit