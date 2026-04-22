import React, { memo, useMemo, useEffect, useState } from 'react';
import { OPTIONS_PAYMENT_METHOD, OPTIONS_TYPE_DELIVERY, OPTIONS_UNIT } from '../../order-manual/OrderManualHelper';
import OrderV2 from '../OrderV2';
import { useOrderContext } from '../OrderV2Context';
import { get_init_checkout_unit, get_init_section_info_customer, get_init_section_info_order, get_init_section_info_product_1, get_init_section_info_product_2, get_init_section_transport_config } from '../init';
import { ORDER_V2_KEYS, STORE_ONLINE, customer_recipient_address, customer_unit } from '../scripts';
import useOrderV2, { OPTIONS_RULE_CHECK } from '../useOrderV2';
import { SOURCE } from '../../source';
import { get_order_at_and_ship_expired_at } from '../helpers';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { useQuery } from '@apollo/client';
import query_coGetListSettingShippingConfigFee from '../../../../../graphql/query_coGetListSettingShippingConfigFee';

const CreateV2 = ({ orderDetail, loadingDetail, isCopyMode, isAfterSale }) => {
    const { OPTIONS_GEN_ID } = useOrderV2();
    const user = useSelector(state => state.auth.user);
    const [shippingConfigFee, setShippingConfigFee] = useState(undefined);

    const store_id = orderDetail?.findOrderDetail?.store_id;

    const { data: shippingConfigDetail, loading: loadingShippingConfig } = useQuery(
        query_coGetListSettingShippingConfigFee,
        {
            variables: { store_id },
            skip: !store_id || !isCopyMode,
            fetchPolicy: 'cache-and-network',
        }
    );

    useEffect(() => {
        if (shippingConfigDetail?.coGetListSettingShippingConfigFee?.list_setting_shipping_fee?.[0]?.shipping_config_fee !== undefined) {
            setShippingConfigFee(
                shippingConfigDetail.coGetListSettingShippingConfigFee.list_setting_shipping_fee[0].shipping_config_fee
            );
        }
    }, [shippingConfigDetail]);

    const { onGetSubUser, optionSubUsers,
        stores, channels, optionsSmeWarehouse, setVariantsGift, setVariantsOrder,
        getWhMapped, getShippingUnit, setSmeWarehouseSelected, set_wh_export_code,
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
            get_init_section_info_product_2(detail, isAfterSale).then(({ _itemValues, _values, _variantsGift, _variantsOrder }) => {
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
            return get_init_section_info_order(detail, optionSubUsers, isCopyMode, isAfterSale);
        }
        return {}
    }, [orderDetail, optionSubUsers])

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
                setTransport(get_init_section_transport_config(detail, optionsShippingUnit, isCopyMode));
            }
        })()
    }, [orderDetail])

    const checkoutLogistic = useMemo(() => {
        const detail = orderDetail?.findOrderDetail;
        if (!!detail) {
            return get_init_checkout_unit(detail, isAfterSale, isCopyMode, shippingConfigFee);
        }
        return {};
    }, [orderDetail, shippingConfigFee]);

    // ******************************************************************************
    // ------------------- Logic tạo mới (không có orderDetail) ---------------------
    // ******************************************************************************

    const initValuesCreate = useMemo(() => {
        const [order_at] = get_order_at_and_ship_expired_at({});
        return {
            [ORDER_V2_KEYS.package_weight_step2]: 0,
            [ORDER_V2_KEYS.gen_id]: OPTIONS_GEN_ID[1].value,
            [ORDER_V2_KEYS.promotion_seller_amount]: 0,
            [ORDER_V2_KEYS.promotion_seller_amount_percent]: 0,
            reCaculateFee: true,
            [ORDER_V2_KEYS.shipping_discount_seller_fee]: 0,
            [ORDER_V2_KEYS.shipping_discount_seller_fee_percent]: 0,
            [ORDER_V2_KEYS.logistic_shipping_fee]: 0,
            [ORDER_V2_KEYS.self_shipping_fee]: 0,
            fixed_shipping_fee_value: undefined,
            shipping_rule_check: OPTIONS_RULE_CHECK[0],
            shipping_config_fee: 0,
            transport_unit: false,
            [ORDER_V2_KEYS.order_at]: dayjs.unix(order_at).toDate(),
            [ORDER_V2_KEYS.shipping_type]: OPTIONS_TYPE_DELIVERY[1].value,
            source: SOURCE.MANUAL,
            promotion_seller_amount_step2_unit: OPTIONS_UNIT[0],
            shipping_discount_seller_fee_step2_unit: OPTIONS_UNIT[0],
            [ORDER_V2_KEYS.payment_method_step2]: OPTIONS_PAYMENT_METHOD[0],
            [ORDER_V2_KEYS.attachments]: [],
            [ORDER_V2_KEYS.staff]: { value: user?.id, label: user?.email },
            [ORDER_V2_KEYS.payment_transaction]: [],
            [ORDER_V2_KEYS.cod]: 0,
            [ORDER_V2_KEYS.seller_coin_cash_back]: 0,
            [ORDER_V2_KEYS.is_kol]: 0,
        };
    }, []);

    const initValues = useMemo(() => {
        if (orderDetail) {
            return {
                ...info,
                ...product1,
                ...product2,
                ...transport,
                ...infoCustomer,
                ...checkoutLogistic,
                source: SOURCE.MANUAL,
                reCaculateFee: true,
                [ORDER_V2_KEYS.payment_method_step2]: OPTIONS_PAYMENT_METHOD[0],
                [ORDER_V2_KEYS.gen_id]: OPTIONS_GEN_ID[1].value,
                ...isAfterSale ? {
                    [ORDER_V2_KEYS.promotion_seller_amount]: 0,
                    [ORDER_V2_KEYS.promotion_seller_amount_percent]: 0,
                    promotion_seller_amount_step2_unit: OPTIONS_UNIT[0],
                    shipping_discount_seller_fee_step2_unit: OPTIONS_UNIT[0],
                } : {},
                [ORDER_V2_KEYS.is_auto_routing]: 1,
                [ORDER_V2_KEYS.paid_price]: orderDetail?.findOrderDetail?.paid_price,
            };
        }
        return {}
    }, [orderDetail, info, product1, product2, transport, infoCustomer, checkoutLogistic]);

    return (
        <OrderV2
            initValues={orderDetail ? initValues : initValuesCreate}
            loading={loadingDetail}
            isCopyMode={isCopyMode}
            isAfterSale={isAfterSale}
            action='create'
        />
    );
};

export default memo(CreateV2);