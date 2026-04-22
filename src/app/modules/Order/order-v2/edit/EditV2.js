import React, { memo, useEffect, useMemo, useState } from 'react';
import OrderV2 from '../OrderV2';
import { useOrderContext } from '../OrderV2Context';
import { get_init_checkout_unit, get_init_loyalty, get_init_promotion, get_init_section_info_customer, get_init_section_info_order, get_init_section_info_payment, get_init_section_info_product_1, get_init_section_info_product_2, get_init_section_transport_config } from '../init';
import { ORDER_V2_KEYS, STORE_ONLINE, customer_recipient_address, customer_unit } from '../scripts';

const EditV2 = ({ orderDetail, loadingDetail }) => {
    const { onGetSubUser, optionSubUsers,
        stores, channels, setAutoRouting, optionsSmeWarehouse, setVariantsGift, setVariantsOrder,
        getWhMapped, getShippingUnit, setSmeWarehouseSelected, set_wh_export_code, setShippingType
    } = useOrderContext()
    useEffect(() => { onGetSubUser() }, [])

    const [infoCustomer, setInfoCustomer] = useState({
        [customer_unit]: {},
        [customer_recipient_address]: {}
    });
    useEffect(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            get_init_section_info_customer(detail).then(_customerData => {
                setInfoCustomer(_customerData)
            })
        }
    }, [orderDetail])

    const product1 = useMemo(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            setAutoRouting(detail?.is_auto_routing)
            const warehouse = optionsSmeWarehouse?.find(wh => wh?.value == detail?.logisticsPackages?.[0]?.sme_warehouse_id)
            setSmeWarehouseSelected(warehouse)
            return get_init_section_info_product_1(detail, stores, channels, warehouse)
        }
        return {}
    }, [orderDetail, stores, channels, optionsSmeWarehouse])

    const [product2, setProduct2] = useState({})
    useEffect(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            get_init_section_info_product_2(detail).then(({ _itemValues, _values, _variantsGift, _variantsOrder }) => {
                setProduct2({ ..._itemValues, ..._values });
                setVariantsGift(_variantsGift)
                setVariantsOrder(_variantsOrder)
            })
        }
    }, [orderDetail])

    useEffect(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            set_wh_export_code(orderDetail?.findOrderDetail?.logisticsPackages?.[0]?.wh_export_code) // hiện tại mình chỉ đang xét đến đơn 1 kiẹn, không làm đến đơn nhiều kiện
            const _store = stores?.find(s => s?.value == detail?.store_id)
            if (_store?.sale_type == STORE_ONLINE) {
                // gọi ở đây để vào màn sửa sẽ filter được option warehouse
                getWhMapped({
                    variables: {
                        is_process_order: 1,
                        store_id: _store?.value
                    },
                })
            }
        }
    }, [orderDetail, stores])
    const info = useMemo(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            return get_init_section_info_order(detail, optionSubUsers)
        }
        return {}
    }, [orderDetail, optionSubUsers])

    const payment = useMemo(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            return get_init_section_info_payment(detail);
        }
        return {}
    }, [orderDetail])

    const [transport, setTransport] = useState({})
    useEffect(() => {
        (async () => {
            const detail = orderDetail?.findOrderDetail;
            if (!!detail) {
                const { data: dataShippingUnit } = await getShippingUnit()
                const optionsShippingUnit = dataShippingUnit?.scGetShippingUnit?.map(item => ({
                    label: item?.name,
                    value: item?.key
                }));
                setShippingType(detail?.logisticsPackages?.[0]?.shipping_type)
                setTransport(get_init_section_transport_config(detail, optionsShippingUnit));
            }
        })()
    }, [orderDetail])

    const checkoutLogistic = useMemo(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            return get_init_checkout_unit(detail);
        }
        return {}
    }, [orderDetail])

    const [loyalty, setLoyalty] = useState({})
    useEffect(() => {
        (async () => {
            const detail = orderDetail?.findOrderDetail;
            if (!!detail) {
                try {
                    const __ = await get_init_loyalty(detail)
                    setLoyalty(__)
                } catch (e) {
                    console.log(e);
                }
            }
        })()
    }, [orderDetail])

    const [promotion, setPromotion] = useState({})
    useEffect(() => {
        (async () => {
            const detail = orderDetail?.findOrderDetail;
            if (!!detail && !!infoCustomer?.customer_processed && !!product1?.[ORDER_V2_KEYS.store]?.value) { // phải có gian thì mới được tạo đơn
                try {
                    const __ = await get_init_promotion(detail, infoCustomer?.id, product1?.[ORDER_V2_KEYS.store]?.sale_type)
                    setPromotion(__)
                } catch (e) {
                    console.log(e);
                }
            }
        })()
    }, [orderDetail, infoCustomer, product1?.[ORDER_V2_KEYS.store]?.value])

    return <OrderV2
        initValues={{
            ...payment,
            ...info,
            ...product1,
            ...product2,
            ...transport,
            ...infoCustomer,
            ...checkoutLogistic,
            ...loyalty,
            ...promotion,
            source: orderDetail?.findOrderDetail?.source,
            reCaculateFee: false,
        }}
        loading={loadingDetail}
        action='edit' />
}

export default memo(EditV2)