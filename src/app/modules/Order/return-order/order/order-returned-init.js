import dayjs from "dayjs";
import client from "../../../../../apollo";
import query_scGetProductVariants2 from "../../../../../graphql/query_scGetProductVariants2";
import query_sme_catalog_product_variant_order_create from "../../../../../graphql/query_sme_catalog_product_variant_order_create";
import query_sme_sub_users_by_pk from "../../../../../graphql/query_sme_sub_users_by_pk";
import { randomString } from "../../../../../utils";
import { OPTIONS_LOGISTIC_PICKUP } from "../../order-edit/OrderManualHelper";
import { OPTIONS_RULE_CHECK } from "../../order-v2/useOrderV2";
import { have_transport, key_item_return_id, key_quantity_return, key_price_return, key_quantity, ORDER_RETURNED_SCRIPT } from "./order-returned-script";
import { BY_SELLER, parse_warehouse_item, RETURN_REASON_OPTIONS, BY_BUYER, BY_SHIPPING_CARRIER, OPTIONS_SHIPPING_FEE_BY } from "./order-returned-helper";
import query_scGetProductVariants3 from "../../../../../graphql/query_scGetProductVariants3";
import query_sme_catalog_product_variant_order_create_2 from "../../../../../graphql/query_sme_catalog_product_variant_order_create_2";
import query_crmFindCustomer3 from "../../../../../graphql/query_crmFindCustomer3";
import { customer_recipient_address, customer_unit } from "../../order-v2/scripts";

export const parse_shipping_unit = (item) => {
    return {
        value: item?.key,
        label: item?.name,
    };
};

export const get_init_section_info_order_returned = (detail) => {
    let images = []
    const logisticProvider = detail?.logisticProvider;
    try {
        images = (JSON.parse(detail?.images || "[]") || [])?.map(__ => ({
            id: randomString(),
            source: __,
            oid: randomString()
        }))
    } catch (error) {
        images = []
    }
    let videos = []
    try {
        videos = (JSON.parse(detail?.buyer_videos || "[]") || [])?.map(__ => ({
            id: randomString(),
            source: __,
            oid: randomString()
        }))
    } catch (error) {
        videos = []
    }
    return {
        [ORDER_RETURNED_SCRIPT.order_id]: detail?.order_id,
        [ORDER_RETURNED_SCRIPT.images]: images,
        [ORDER_RETURNED_SCRIPT.buyer_videos]: videos,
        [ORDER_RETURNED_SCRIPT.sme_note]: detail?.sme_note,
        [ORDER_RETURNED_SCRIPT.message_to_seller]: detail?.message_to_seller,
        [ORDER_RETURNED_SCRIPT.return_type]: detail?.return_type,
        [ORDER_RETURNED_SCRIPT.sme_reason_type]: RETURN_REASON_OPTIONS.find(option => option?.value == detail?.sme_reason_type),
        [ORDER_RETURNED_SCRIPT.sme_reason_text]: detail?.sme_reason_text,
        id: detail?.id,
        [ORDER_RETURNED_SCRIPT.source]: detail?.source,
        [ORDER_RETURNED_SCRIPT.source_id]: logisticProvider?.source_id,
        [ORDER_RETURNED_SCRIPT.source_type]: logisticProvider?.source_type,
        order_paid_price: detail?.order?.paid_price,
        process_status: detail?.process_status, // trạng thái trở về
        refund_status: detail?.refund_status, // trạng thái hoàn tiền
        status: detail?.status, // trạng thái đơn hoàn
    }
}

export const get_init_section_info_general = async (detail, user) => {
    let subUser = null;
    try {
        const { data } = await client.query({
            query: query_sme_sub_users_by_pk,
            variables: { id: +detail?.created_staff },
            fetchPolicy: "network-only",
        });
        subUser = !!data?.sme_sub_users_by_pk ? {
            value: data?.sme_sub_users_by_pk?.id,
            label: data?.sme_sub_users_by_pk?.username
        } : null;
    } catch (error) {
        subUser = null;
    }

    const created_staff = [{ value: user?.id, label: user?.email }, subUser].filter(Boolean).find(u => u?.value == detail?.created_staff);
    return {
        [ORDER_RETURNED_SCRIPT.reverse_request_time]: !detail?.reverse_request_time ? null : dayjs.unix(detail?.reverse_request_time).toDate(),
        [ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id]: detail?.is_auto_gen_ref_id,
        [ORDER_RETURNED_SCRIPT.ref_return_id]: detail?.ref_return_id,
        [ORDER_RETURNED_SCRIPT.created_staff]: created_staff,
        [ORDER_RETURNED_SCRIPT.utm]: detail?.utm,
    }
}

export const get_init_section_info_refund = (detail) => {
    return {
        [ORDER_RETURNED_SCRIPT.refund_total]: detail?.refund_total,
    }
}

export const get_init_warehouse_store_and_channel = async (detail, dataStore, getSmeWarehouse) => {
    const { data: dataCatalogStores } = await getSmeWarehouse({
        variables: {
            limit: 1,
            offset: 0,
            where: {
                id: { _eq: detail?.sme_warehouse_id }
            }
        }
    });
    const warehouses = dataCatalogStores?.smeWarehouse?.data?.map(wh => parse_warehouse_item(wh)) || [];
    const store = dataStore?.stores?.find(s => s?.value == detail?.store_id);
    const channel = dataStore?.channels?.find(c => c?.value == detail?.connector_channel_code);
    return {
        [ORDER_RETURNED_SCRIPT.sme_warehouse_id]: warehouses?.find(wh => wh?.value == detail?.sme_warehouse_id),
        [ORDER_RETURNED_SCRIPT.connector_channel_code]: channel,
        [ORDER_RETURNED_SCRIPT.store_id]: store,
        sale_type: store?.sale_type
    }
}
export const get_init_section_info_transport = async (detail, getShippingUnit) => {
    const logisticProvider = detail?.logisticProvider;
    if (!!detail?.shipping_chosen_by) {
        if (detail?.shipping_chosen_by == BY_SELLER) {
            const { data: shippingUnit } = await getShippingUnit();
            const optionsShippingUnit = shippingUnit?.scGetShippingUnit?.map(item => parse_shipping_unit(item));
            return {
                [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: detail?.shipping_chosen_by,
                [ORDER_RETURNED_SCRIPT.width]: detail?.width,
                [ORDER_RETURNED_SCRIPT.length]: detail?.length,
                [ORDER_RETURNED_SCRIPT.height]: detail?.height,
                [ORDER_RETURNED_SCRIPT.weight]: detail?.weight,
                [ORDER_RETURNED_SCRIPT.shipping_rule_check]: OPTIONS_RULE_CHECK.find(option => option?.value == detail?.shipping_rule_check),
                [ORDER_RETURNED_SCRIPT.p_delivery_method]: OPTIONS_LOGISTIC_PICKUP.find(option => option?.value == detail?.p_delivery_method),
                [ORDER_RETURNED_SCRIPT.shipping_carrier]: optionsShippingUnit?.find(option => option?.value == detail?.shipping_carrier),
                [ORDER_RETURNED_SCRIPT.tracking_number]: detail?.tracking_number,
                [ORDER_RETURNED_SCRIPT.shipping_original_fee]: detail?.shipping_original_fee,
                [ORDER_RETURNED_SCRIPT.shipping_note]: detail?.shipping_note,
                [ORDER_RETURNED_SCRIPT.paid_shipping_fee]: detail?.paid_shipping_fee,
                [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: detail?.shipping_discount_seller_fee,
                [ORDER_RETURNED_SCRIPT.s3_document]: detail?.s3_document,
                [ORDER_RETURNED_SCRIPT.shipping_fee_by]: OPTIONS_SHIPPING_FEE_BY.find(option => option?.value == (detail?.shipping_fee_by || OPTIONS_SHIPPING_FEE_BY[1].value)),
                [have_transport]: true,
            }
        }
        if (detail?.shipping_chosen_by == BY_SHIPPING_CARRIER) {
            return {
                [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: detail?.shipping_chosen_by,
                [ORDER_RETURNED_SCRIPT.width]: logisticProvider?.package_width,
                [ORDER_RETURNED_SCRIPT.length]: logisticProvider?.package_length,
                [ORDER_RETURNED_SCRIPT.height]: logisticProvider?.package_height,
                [ORDER_RETURNED_SCRIPT.weight]: logisticProvider?.package_weight,
                [ORDER_RETURNED_SCRIPT.shipping_rule_check]: OPTIONS_RULE_CHECK.find(option => option?.value == logisticProvider?.shipping_rule_check),
                [ORDER_RETURNED_SCRIPT.p_delivery_method]: OPTIONS_LOGISTIC_PICKUP.find(option => option?.value == detail?.p_delivery_method),
                [ORDER_RETURNED_SCRIPT.tracking_number]: logisticProvider?.tracking_number,
                [ORDER_RETURNED_SCRIPT.shipping_original_fee]: detail?.shipping_original_fee,
                [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: detail?.shipping_discount_seller_fee,
                [ORDER_RETURNED_SCRIPT.s3_document]: logisticProvider?.s3_document,
                [have_transport]: true,
                [ORDER_RETURNED_SCRIPT.shipping_fee_by]: OPTIONS_SHIPPING_FEE_BY.find(option => option?.value == (detail?.shipping_fee_by || OPTIONS_SHIPPING_FEE_BY[1].value)),
                [ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee]: detail?.shipping_original_fee - detail?.shipping_fee_gap,
                [ORDER_RETURNED_SCRIPT.shipping_fee_gap]: detail?.shipping_fee_gap,
                [ORDER_RETURNED_SCRIPT.recalculate_fee]: logisticProvider?.logistic_provider_connected_id ? false : true,
                current_logistic: logisticProvider?.logistic_provider_connected_id ?
                    {
                        date_delivery_id: logisticProvider?.date_delivery_id,
                        date_delivery_shift: logisticProvider?.date_delivery_shift,
                        date_pick_shift: logisticProvider?.date_pick_shift,
                        delivery_work_shift: logisticProvider?.delivery_work_shift,
                        logistic_provider_shop_id: logisticProvider?.logistic_provider_shop_id,
                        shop_id: logisticProvider?.logisticProviderShop?.shop_id,
                        logo_logistic_provider: logisticProvider?.logo_logistic_provider,
                        pick_shift_id: logisticProvider?.pick_shift_id,
                        pick_work_shift: logisticProvider?.pick_work_shift,
                        price: detail?.shipping_original_fee,
                        shipping_carrier: logisticProvider?.shipping_carrier,
                        shipping_service_adds: (logisticProvider?.logisticShippingServiceAdds || [])?.map(sa => ({ price: sa?.price, service: sa?.service })),
                        shipping_service: logisticProvider?.shipping_service,
                        logistic_provider_connected_id: logisticProvider?.logistic_provider_connected_id,
                    }
                    : null,
            }
        }
        if (detail?.shipping_chosen_by == BY_BUYER) {
            return {
                [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: detail?.shipping_chosen_by,
                [ORDER_RETURNED_SCRIPT.shipping_original_fee]: detail?.shipping_original_fee,
                [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: detail?.shipping_discount_seller_fee,
                [ORDER_RETURNED_SCRIPT.shipping_fee_by]: OPTIONS_SHIPPING_FEE_BY.find(option => option?.value == (detail?.shipping_fee_by || OPTIONS_SHIPPING_FEE_BY[1].value)),
                [have_transport]: true,
            }
        }
    }
    return {}
}

export const get_init_section_info_customer = async (detail) => {
    const customer_id = detail?.customer_id;
    if (!customer_id) return {}
    const { data } = await client.query({
        query: query_crmFindCustomer3,
        variables: { sc_customer_id: customer_id },
        fetchPolicy: "network-only",
    });

    let _customer = null
    const detailCustomer = detail?.customer;
    const crmCustomer = data?.crmFindCustomer || {}
    if (!!detailCustomer) {
        // customer này phải có đủ field như trong api query_crmGetCustomers2
        _customer = {
            ...detailCustomer,
            crmCustomerRecipientAddress: crmCustomer?.crmCustomerRecipientAddress,
            sc_customer_id: detailCustomer?.id,
            id: detailCustomer?.unified_id,
            birthday: !!detailCustomer?.birthdate ? dayjs.unix(detailCustomer?.birthdate).format("YYYY-MM-DD") : null,
            name: detailCustomer?.full_name,
            ref_customer_id: detailCustomer.ref_id,
            customer_code: crmCustomer?.customer_code
        }
    }

    let _customer_recipient_address = null
    const detailCustomerRecipientAddress = detail?.customerRecipientAddress
    if (!!detailCustomerRecipientAddress) {
        const customerRecipientAddress = crmCustomer?.crmCustomerRecipientAddress?.find(_ => _?.sc_recipient_address_id == detail?.recipient_address_id) || {}
        _customer_recipient_address = {
            ...detailCustomerRecipientAddress,
            sc_recipient_address_id: detailCustomerRecipientAddress?.id,
            id: customerRecipientAddress?.id,
            district_name: detailCustomerRecipientAddress?.district,
            address: detailCustomerRecipientAddress?.full_address,
            name: detailCustomerRecipientAddress?.full_name,
            province_code: detailCustomerRecipientAddress?.state_code,
            province_name: detailCustomerRecipientAddress?.state,
            wards_name: detailCustomerRecipientAddress?.ward
        }
    }
    return {
        [customer_unit]: _customer,
        [customer_recipient_address]: _customer_recipient_address,
        customer_processed: true // cờ tạm
    }
}

export const get_sme_and_sc_variant_by_ids = async (sc_variant_ids, sme_variant_ids) => {
    let _scVariant = []
    try {
        if (!!sc_variant_ids.length) {
            const { data: scVariants } = await client.query({
                query: query_scGetProductVariants2,
                variables: { variant_ids: sc_variant_ids },
                fetchPolicy: "network-only",
            });
            _scVariant = scVariants?.scGetProductVariants?.variants || []
        }
    } catch (error) {
        _scVariant = []
    }
    let _smeVariants = []
    try {
        if (!!sme_variant_ids.length) {
            const { data: smeVariants } = await client.query({
                query: query_sme_catalog_product_variant_order_create,
                variables: {
                    where: {
                        id: { _in: sme_variant_ids },
                    },
                },
                fetchPolicy: "network-only",
            });
            _smeVariants = smeVariants?.sme_catalog_product_variant || []
        }
    } catch (error) {
        _smeVariants = []
    }

    return {
        _scVariant,
        _smeVariants,
    }
}

export const get_sme_and_sc_variant_by_ids_2 = async (sc_variant_ids, sme_variant_ids) => {
    let _scVariant = []
    try {
        if (!!sc_variant_ids.length) {
            const { data: scVariants } = await client.query({
                query: query_scGetProductVariants3,
                variables: { variant_ids: sc_variant_ids },
                fetchPolicy: "network-only",
            });
            _scVariant = scVariants?.scGetProductVariants?.variants || []
        }
    } catch (error) {
        _scVariant = []
    }
    let _smeVariants = []
    try {
        if (!!sme_variant_ids.length) {
            const { data: smeVariants } = await client.query({
                query: query_sme_catalog_product_variant_order_create_2,
                variables: {
                    where: {
                        id: { _in: sme_variant_ids },
                    },
                },
                fetchPolicy: "network-only",
            });
            _smeVariants = smeVariants?.sme_catalog_product_variant || []
        }
    } catch (error) {
        _smeVariants = []
    }

    return {
        _scVariant,
        _smeVariants,
    }
}

export const get_init_section_info_product = async (detail) => {
    const _returnOrderItems = detail?.returnOrderItems || []
    const sc_variant_ids = _returnOrderItems?.map(_ => _?.sc_variant_id)
    const sme_variant_ids = _returnOrderItems?.map(_ => _?.sme_variant_id)
    const { _scVariant, _smeVariants } = await get_sme_and_sc_variant_by_ids(sc_variant_ids, sme_variant_ids)

    const _values = {}
    const _variantsOrder = []
    const _variantsGift = []

    _returnOrderItems.forEach(_item => {
        const is_gift = _item?.orderItem?.is_gift
        const order_item_id = _item?.order_item_id
        try {
            if (!is_gift) {
                const _sme = _smeVariants?.find(_ => _?.id == _item?.sme_variant_id)
                if (!!_item?.sc_variant_id) {
                    // hàng hoá sàn
                    const _sc = _scVariant?.find(_ => _?.id == _item?.sc_variant_id)
                    _variantsOrder.push({
                        variant: _sc,
                        is_sc: true,
                        order_item_id: order_item_id,
                        _sme_variant_linked: _sme // với đơn từ sàn thì sẽ có trường hợp hàng hoá sàn không có liên kết với hàng hoá kho
                    })
                }
                else if (!!_item?.sme_variant_id) {
                    // hàng hoá kho
                    _variantsOrder.push({ variant: _sme, order_item_id: order_item_id, })
                }
            }
            else {
                const _gift = _smeVariants.find(_ => _?.id == _item?.sme_variant_id)
                if (!!_gift)
                    _variantsGift.push({ variant: { ..._gift, is_gift: true }, order_item_id: order_item_id, })
            }
        }
        catch (e) {
            console.error(e)
        }

        const _variant_id = is_gift ? _item?.sme_variant_id : (_item?.sc_variant_id || _item?.sme_variant_id)
        _values[key_price_return(is_gift, _variant_id, order_item_id)] = is_gift ? 0 : (_item?.item_price || 0)
        _values[key_quantity(is_gift, _variant_id, order_item_id)] = _item?.quantity
        _values[key_quantity_return(is_gift, _variant_id, order_item_id)] = _item?.return_quantity
        _values[key_item_return_id(is_gift, _variant_id, order_item_id)] = _item?.id
    })

    return {
        _itemValues: _values,
        _variantsGift,
        _variantsOrder,
    }
}

export const get_init_variants_from_order_item = async (_orderItems, isRefund = false, reset = false) => {
    const sc_variant_ids = _orderItems?.map(_ => _?.sc_variant_id)
    const sme_variant_ids = _orderItems?.map(_ => _?.sme_variant_id)
    const { _scVariant, _smeVariants } = await get_sme_and_sc_variant_by_ids(sc_variant_ids, sme_variant_ids)
    const _values = {}
    const _variantsOrder = []
    const _variantsGift = []

    _orderItems.forEach(_item => {
        const is_gift = _item?.is_gift
        const order_item_id = _item?.id
        try {
            if (!is_gift) {
                const _sme = _smeVariants?.find(_ => _?.id == _item?.sme_variant_id)
                if (!!_item?.sc_variant_id) {
                    // hàng hoá sàn
                    const _sc = _scVariant?.find(_ => _?.id == _item?.sc_variant_id)
                    _variantsOrder.push({
                        variant: _sc,
                        is_sc: true,
                        order_item_id: order_item_id,
                        _sme_variant_linked: _sme // với đơn từ sàn thì sẽ có trường hợp hàng hoá sàn không có liên kết với hàng hoá kho
                    })
                }
                else if (!!_item?.sme_variant_id) {
                    // hàng hoá kho
                    _variantsOrder.push({ variant: _sme, order_item_id: order_item_id })
                }
            }
            else {
                const _gift = _smeVariants.find(_ => _?.id == _item?.sme_variant_id)
                if (!!_gift)
                    _variantsGift.push({ variant: { ..._gift, is_gift: true }, order_item_id: order_item_id })
            }
        }
        catch (e) {
            console.error(e)
        }

        const _variant_id = is_gift ? _item?.sme_variant_id : (_item?.sc_variant_id || _item?.sme_variant_id)
        _values[key_price_return(is_gift, _variant_id, order_item_id)] = is_gift ? 0 : (!!_item?.original_price ? _item?.original_price / _item?.quantity_purchased : 0)
        _values[key_quantity(is_gift, _variant_id, order_item_id)] = _item?.quantity_purchased
        // if (isRefund) {
        _values[key_quantity_return(is_gift, _variant_id, order_item_id)] = _item?.quantity_purchased
        // }
        if (!!reset) {
            _values[key_quantity_return(is_gift, _variant_id, order_item_id)] = 0
        }
    })
    return {
        _itemValues: _values,
        _variantsGift,
        _variantsOrder
    }
}