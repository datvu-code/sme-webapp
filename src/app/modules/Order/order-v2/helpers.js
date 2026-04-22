import dayjs from 'dayjs';
import { TYPE_ORDER, TYPE_PRODUCT, TYPE_SC, TYPE_SME } from '../../Marketing/promotion/promotion-helper';
import { OPTIONS_PAYMENT_METHOD, OPTIONS_TYPE_DELIVERY } from '../order-manual/OrderManualHelper';
import { ORDER_V2_KEYS, STORE_OFFLINE, STORE_ONLINE, customer_recipient_address, customer_unit, key_discount, key_id, key_price, key_quantity, key_unit, key_voucher_order, key_voucher_product, loyalty_earn, loyalty_redeem } from './scripts';
import client from '../../../../apollo';
import query_crmGetCustomersByUnified2 from '../../../../graphql/query_crmGetCustomersByUnified2';

export const NHAP_TAY = 1
export const HE_THONG_TU_DONG_TAO = 2
export const NEW_ADDRESS = 1;
export const OLD_ADDRESS = 0
export const LIMIT_ADD_VARIANT = 100;
export const USEABLE = 1;
export const UNUSEABLE = 0;
export const MAX_NUMBER = 100000000000

/** elm: productVariant */
export const getScVariantAsset = (elm) => {
    let _asset = null
    try {
        let _sc_product_attributes_value = JSON.parse(elm?.sc_product_attributes_value)
        let _variantAttributeValue = elm?.product?.variantAttributeValues?.find(_value => {
            return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index)
        })
        if (!!_variantAttributeValue) {
            _asset = _variantAttributeValue.scVariantValueAssets[0]
        }
    } catch (error) {

    }
    try {
        if (!_asset) {
            let _variantAttributeValue = _.sortBy(elm?.product?.productAssets || [], 'position')
            if (!!_variantAttributeValue) {
                _asset = _variantAttributeValue[0]
            }
        }
    } catch (error) { }
    return _asset;
}

/** elm: productVariant */
export const getScVariantName = (elm) => {
    let hasAttribute = elm?.product?.variantAttributeValues?.length > 0;
    if (hasAttribute) {
        let combinationVariant = [];

        let _sc_product_attributes_value = elm?.sc_product_attributes_value ? JSON.parse(elm?.sc_product_attributes_value) : []
        let _sc_product_variant_attr = elm?.product.productVariantAttributes

        let _variantAttributeValue = elm?.product?.variantAttributeValues?.filter(_value => {
            return _sc_product_attributes_value.includes(_value.ref_index)
        })
        _variantAttributeValue.forEach(variant_attr_value => {
            _sc_product_variant_attr.forEach(variant_attr => {
                if (variant_attr_value.sc_variant_attribute_id == variant_attr.id) {
                    combinationVariant.push(variant_attr_value.value)
                }
            });
        });
        return combinationVariant.join(' - ')
    }
    return ''
}

export const getWeight = (item) => {
    let variant = item?.is_sc ? item?._sme_variant_linked : item?.variant
    return variant?.sme_catalog_product?.sme_catalog_product_ship_package_infos?.[0]?.weight || 0
}

export const getLength = (item) => {
    let variant = item?.is_sc ? item?._sme_variant_linked : item?.variant
    return variant?.sme_catalog_product?.sme_catalog_product_ship_package_infos?.[0]?.size_length || 0
}
export const getWidth = (item) => {
    let variant = item?.is_sc ? item?._sme_variant_linked : item?.variant
    return variant?.sme_catalog_product?.sme_catalog_product_ship_package_infos?.[0]?.size_width || 0
}
export const getHeight = (item) => {
    let variant = item?.is_sc ? item?._sme_variant_linked : item?.variant
    return variant?.sme_catalog_product?.sme_catalog_product_ship_package_infos?.[0]?.size_height || 0
}

export const get_createOrder_customer_info = (values) => {
    const customer = values[customer_unit];
    const crm_customer_id = values[customer_recipient_address]?.crm_customer_id;
    const res = {
        customer_info: {
            unified_id: customer?.id,
            crm_customer_id: crm_customer_id,
            sc_customer_id: customer?.sc_customer_id,
            name: customer?.name,
            phone: customer?.phone,
            email: customer?.email,
            birthdate: customer?.birthday ? dayjs(customer?.birthday).unix() : null,
            sex: customer?.sex,
            ref_customer_id: customer?.ref_customer_id
        }
    }
    console.log('get_createOrder_customer_info', res);
    return res
}

export const get_createOrder_received_address = (values) => {
    const customerRecipientAddress = values?.[customer_recipient_address];
    const res = {
        received_address: {
            crm_address_id: customerRecipientAddress?.id,
            sc_recipient_address_id: customerRecipientAddress?.sc_recipient_address_id,
            name: customerRecipientAddress?.name,
            phone: customerRecipientAddress?.phone,
            district_code: customerRecipientAddress?.district_code,//
            district_name: customerRecipientAddress?.district_name,
            state_code: customerRecipientAddress?.province_code,//
            state_name: customerRecipientAddress?.province_name,
            full_address: customerRecipientAddress?.address,
            ward_code: customerRecipientAddress?.ward_code, //
            ward_name: customerRecipientAddress?.wards_name,
            is_new: customerRecipientAddress?.is_new
        }
    }
    console.log('get_createOrder_received_address', res)
    return res
}

export const get_createOrder_customer = async (values) => {
    const customer = values[customer_unit];
    const unified_id = isNaN(customer?.id) ? null : customer?.id; // trường hợp tạo nháp thì id là string
    const order_channel = values[ORDER_V2_KEYS.channel]?.value;
    const _customer = {
        customer_info: {
            // crm_customer_id: customer?.id,
            sc_customer_id: customer?.sc_customer_id || null,
            name: customer?.name,
            phone: customer?.phone,
            email: customer?.email,
            birthdate: customer?.birthday ? dayjs(customer?.birthday).unix() : null,
            sex: customer?.sex,
            ref_customer_id: customer?.ref_customer_id || null,
            unified_id
        }
    }

    const customerRecipientAddress = values?.[customer_recipient_address];
    let crm_address_id = customerRecipientAddress?.sc_recipient_address_id;
    if (!!customerRecipientAddress?.sc_recipient_address_id && (customerRecipientAddress?.sc_recipient_address_id + "").includes(customer_recipient_address)) {
        crm_address_id = null
    }
    const _address = {
        received_address: {
            crm_address_id,
            sc_recipient_address_id: customerRecipientAddress?.sc_recipient_address_id || null,
            name: customerRecipientAddress?.name,
            phone: customerRecipientAddress?.phone,
            district_code: customerRecipientAddress?.district_code,//
            district_name: customerRecipientAddress?.district_name,
            state_code: customerRecipientAddress?.province_code,//
            state_name: customerRecipientAddress?.province_name,
            full_address: customerRecipientAddress?.address,
            ward_code: customerRecipientAddress?.ward_code, //
            ward_name: customerRecipientAddress?.wards_name,
            is_new: customerRecipientAddress?.is_new
        }
    }

    if (!!unified_id && !!values?.customer_address_changed) { // nếu có thay đổi thì mới cần chạy logic verify này
        const { data: dataCrmGetCustomersByUnified } = await client.query({
            query: query_crmGetCustomersByUnified2,
            variables: {
                unified_id: Number(unified_id),
                page: 1,
                per_page: 1000,
            }
        })
        const customerByUnified = dataCrmGetCustomersByUnified?.crmGetCustomersByUnified?.data?.find(c => {
            return c?.connector_channel_code == order_channel
        });
        _customer.customer_info.ref_customer_id = customerByUnified?.ref_customer_id || null;
        _customer.customer_info.sc_customer_id = customerByUnified?.sc_customer_id || null;
        const thisCustomerAddress = (customer?.crmCustomerRecipientAddress || [])?.find(a => a?.crm_customer_id == customerByUnified?.id);
        if (!thisCustomerAddress) {
            _address.received_address.sc_recipient_address_id = null;
            _address.received_address.crm_address_id = null;
        }
    }

    if (!customerRecipientAddress?.sc_recipient_address_id) {
        _address.received_address.sc_recipient_address_id = null;
        _address.received_address.crm_address_id = null;
    }

    const res = {
        ..._customer,
        ..._address
    }
    console.log('get_createOrder_customer', res);
    return res
}

export const get_createOrder_package_data = (values, transportUnit, isCopyMode) => {
    // const isGHN = values[ORDER_V2_KEYS.shipping_type] == 2 && values['service_logistic']?.provider_system_code == KEY_GHN;
    // const isGHTK = values[ORDER_V2_KEYS.shipping_type] == 2 && values['service_logistic']?.provider_system_code == KEY_GHTK;
    const key_station = 'station'
    const current_logistic = !!values?.current_logistic ? _.omit(values.current_logistic, ['price', 'logo_logistic_provider', 'shop_id', 'logistic_provider_connected_id']) : null;

    const res = {
        package_data: {
            ...(!isCopyMode && (!!values?.package_id ? { id: values?.package_id } : {})),
            ...(transportUnit ? {
                package_weight: values[ORDER_V2_KEYS.package_weight_step2],
                package_length: values[ORDER_V2_KEYS.package_length_step2],
                package_width: values[ORDER_V2_KEYS.package_width_step2],
                package_height: values[ORDER_V2_KEYS.package_height_step2],
                shipping_rule_check: values['shipping_rule_check']?.value || null, // quy định kiểm hàng
                shipping_type: +values[ORDER_V2_KEYS.shipping_type], //1
                tracking_number: values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[0].value ? values[ORDER_V2_KEYS.tracking_number] : null,
                s3_document: values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[0].value ? values[ORDER_V2_KEYS.s3_document] : null,
                cod: values[ORDER_V2_KEYS.cod] || 0,
                ...(!!current_logistic ? current_logistic
                    : {
                        shipping_service: values['service_logistic']?.code,
                        shipping_carrier: values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[0].value ? values[ORDER_V2_KEYS.shipping_carrier]?.value : `${values[`service_logistic`]?.name} ${values['service_logistic']?.serviceName}`,
                        logistic_provider_shop_id: values['service_logistic']?.shop_id || null,
                        // ...((isGHN || isGHTK) && values['pick_shift'] && values[ORDER_V2_KEYS.p_delivery_method]?.value == 1 ?
                        //     {
                        pick_shift_id: values['pick_shift']?.id,
                        date_pick_shift: values['pick_shift']?.date,
                        pick_work_shift: values['pick_shift']?.pick_work_shift,
                        date_delivery_shift: values['delivery_appointment']?.date,
                        delivery_work_shift: values['delivery_appointment']?.delivery_work_shift,
                        date_delivery_id: values['delivery_appointment']?.id,
                        //     } : {}),
                        // ...(isGHN && values[key_station] && values[ORDER_V2_KEYS.p_delivery_method]?.value == 2 ? { 
                        station_id: values[key_station]?.value,
                        // } : {}),
                        shipping_service_adds: !!values['insuranceFee'] ? [{ price: values['insuranceFee']?.price, service: values['insuranceFee']?.code }] : []
                    })
            } : {
                package_weight: null,
                package_length: null,
                package_width: null,
                package_height: null,
                shipping_rule_check: null, // quy định kiểm hàng
                shipping_type: null,
                shipping_service: '',
                shipping_carrier: '',
                tracking_number: null,
                s3_document: null,
                shipping_service_adds: [],
                cod: 0,
            }),
            tag_ids: (values[ORDER_V2_KEYS.tags] || []).map(tag => tag?.value),
        }
    }
    console.log('get_createOrder_package_data', res)
    return res
}

export const get_createOrder_order_info = (values, transportUnit, isAutoRouting, currentUser, isCopyMode, isAfterSale) => {
    const [order_at, ship_expired_at] = get_order_at_and_ship_expired_at(values)
    const res = {
        order_info: {
            ...(!isCopyMode && { id: values?.order_id }),
            connector_channel_code: values[ORDER_V2_KEYS.channel]?.value,
            fulfillment_provider_connected_id: isAutoRouting == 1 ? null : values[ORDER_V2_KEYS.sme_warehouse_step1]?.fulfillment_provider_connected_id,
            fulfillment_provider_type: isAutoRouting == 1 ? null : values[ORDER_V2_KEYS.sme_warehouse_step1]?.fulfillment_by,
            fulfillment_provider_wh_code: isAutoRouting == 1 ? null : values[ORDER_V2_KEYS.sme_warehouse_step1]?.fulfillment_provider_wms_code,
            is_auto_routing: isAutoRouting,
            is_auto_gen_ref_id: +values[ORDER_V2_KEYS.gen_id],
            logistic_provider_connected_id: transportUnit ? (values[ORDER_V2_KEYS.shipping_type] == 2 ? (values?.current_logistic?.logistic_provider_connected_id || values['service_logistic']?.logisticId) : null) : null, // ------------------------
            loyalty_id: values[loyalty_redeem]?.id,
            loyalty_point: values[loyalty_redeem]?.point,
            loyalty_price: values[loyalty_redeem]?.discount,
            loyalty_point_earn: values[loyalty_earn]?.point_earn,
            marketing_staff: values[ORDER_V2_KEYS.marketing_staff]?.value,
            message_to_seller: values[ORDER_V2_KEYS.message_to_seller],
            attachments: values[ORDER_V2_KEYS.attachments].map(att => ({ source: att.source, name: att.name })),
            order_at,
            p_delivery_method: values[ORDER_V2_KEYS.p_delivery_method]?.value, // transport ---------------------------
            paid_at: values[ORDER_V2_KEYS.payment_method_step2]?.value != OPTIONS_PAYMENT_METHOD[0].value ? values[ORDER_V2_KEYS.paid_at_step2] : null,
            payment_method: values[ORDER_V2_KEYS.payment_method_step2]?.value,
            payment_transaction_code: values[ORDER_V2_KEYS.payment_method_step2]?.value != OPTIONS_PAYMENT_METHOD[0].value ? values[ORDER_V2_KEYS.payment_transaction_code_step2] : null,
            person_in_charge: currentUser?.email,
            promotion_seller_amount: (!!values[key_voucher_order] || !!values[key_voucher_product]) ?
                ((values[key_voucher_order]?.discount_price || 0) + (values[key_voucher_product]?.discount_price || 0)) :
                values[ORDER_V2_KEYS.promotion_seller_amount],
            ref_id: values[ORDER_V2_KEYS.ref_id],
            ref_shop_id: values[ORDER_V2_KEYS.store]?.ref_shop_id,
            related_order: values[ORDER_V2_KEYS.related_order],
            ...(
                isAfterSale
                    ? { related_order_id: values?.order_id }
                    : values?.related_order_id
                        ? { related_order_id: values?.related_order_id }
                        : {}
            ),
            sales_person: values[ORDER_V2_KEYS.staff]?.value || (currentUser?.id + ""), //
            sc_warehouse_id: null,
            ship_expired_at,
            shipping_discount_seller_fee: values[ORDER_V2_KEYS.shipping_discount_seller_fee] || values[ORDER_V2_KEYS.shipping_discount_seller_fee_percent],
            shipping_original_fee: transportUnit ? (values[ORDER_V2_KEYS.shipping_type] == 2 ? values[ORDER_V2_KEYS.logistic_shipping_fee] : values[ORDER_V2_KEYS.self_shipping_fee]) : 0, // ---------------------------
            shipping_config_fee: values[ORDER_V2_KEYS.shipping_config_fee],
            has_shipping_config_fee: values[ORDER_V2_KEYS.has_shipping_config_fee] || 0,
            sme_note: values[ORDER_V2_KEYS.sme_note],
            sme_warehouse_id: isAutoRouting == 1 ? null : values[ORDER_V2_KEYS.sme_warehouse_step1]?.value, // màn tạo đơn thủ công/ tạo đơn sau bán và Tự động điều phối (isAutoRouting == 1) thì không truyền sme_warehouse_id lên (cmt trong task 3067)
            store_id: values?.store?.value,
            utm: values?.utm,
            is_kol: values[ORDER_V2_KEYS.is_kol] || 0,
        }
    }
    console.log('get_createOrder_order_info', res)
    return res
}

export const get_createOrder_payment_transactions = (values) => {
    const res = {
        payment_transactions: (values[ORDER_V2_KEYS.payment_transaction] || []).map(transaction => {
            const { created_at, __typename, identifier, qr_code, ...rest } = transaction || {};
            return rest;
        })
    }
    return res
}

export const get_order_at_and_ship_expired_at = (values) => {
    let _ship_expired_at = null;
    let order_at = !!values[ORDER_V2_KEYS.order_at] ? dayjs(values[ORDER_V2_KEYS.order_at]).unix() : dayjs().unix();
    if (!!values[ORDER_V2_KEYS.ship_expired_at]) {
        _ship_expired_at = dayjs(values[ORDER_V2_KEYS.ship_expired_at]).unix()
    } else {
       _ship_expired_at = null;
    }
    return [order_at, _ship_expired_at]
}

export const get_createOrder_order_items = (values, isAutoRouting, items, isCopyMode) => {
    const voucherProduct = values[key_voucher_product];
    const apply_items = voucherProduct?.apply_items || [];
    const res = {
        order_items: items?.map((variant, index) => {
            const _variant = variant?.variant   
            const isSc = !!variant?.is_sc
            const _smeVariant = isSc ? variant?._sme_variant_linked : _variant
            const _is_gift = isSc ? false : _variant?.is_gift; // quà tặng hàng hoá sàn thì coi là một hàng hoá sàn (giống logic trong init.js)
            const orderItemId = variant?.id;
            const _key_unit = key_unit(_is_gift, _variant?.id, orderItemId)
            const _key_price = key_price(_is_gift, _variant?.id, orderItemId)
            const _key_quantity = key_quantity(_is_gift, _variant?.id, orderItemId)
            const _key_discount = key_discount(_is_gift, _variant?.id, orderItemId)
            const _key_id = key_id(_is_gift, _variant?.id, orderItemId)

            const [variantDiscountUnit, variantPrice, variantDiscount] = [
                values[_key_unit],
                values[_key_price],
                values[_key_discount],
            ]
            let discountSellerAmount;
            if (variantDiscountUnit?.value) {
                discountSellerAmount = Math.round((variantDiscount * variantPrice) / 100)
            } else {
                discountSellerAmount = variantDiscount
            }
            const sc_variant_id = get_sc_variant_id_from_item(variant)
            const sme_variant_id = get_sme_variant_id_from_item(variant)
            const voucherApplied = apply_items?.find(item => !_is_gift && item?.sme_product_variant_id == sme_variant_id)
            let ref_id = gen_item_ref_id(_smeVariant?.id, index);
            const key_ref_id = get_key_map_order_item_with_ref_id(_smeVariant?.id, _is_gift)
            if (!!values?.mapOrderItemWithRefId?.[key_ref_id]) ref_id = values?.mapOrderItemWithRefId[key_ref_id]
            const comboItemsView = _smeVariant?.combo_items_view || [];
            return {
                ...(!isCopyMode && { id: values[_key_id] }),
                sc_product_id: _variant?.product?.id,
                sc_variant_id,
                ref_product_id: _variant?.product?.ref_id,
                ref_variant_id: isSc ? _variant?.ref_id : null,
                product_name: _variant?.product?.name,
                variant_name: isSc ? _variant?.name : null,
                variant_sku: isSc ? _variant?.sku : null,
                sme_product_id: _smeVariant?.sme_catalog_product?.id,
                sme_product_name: _smeVariant?.sme_catalog_product?.name,
                sme_product_sku: _smeVariant?.sme_catalog_product?.sku,
                sme_variant_id,
                sme_variant_name: _smeVariant?.attributes?.length > 0 ? _smeVariant?.name : null,
                sme_variant_sku: _smeVariant?.sku,
                sme_variant_full_name: _smeVariant?.variant_full_name,
                quantity_purchased: values[_key_quantity],
                original_price: variantPrice,
                discount_seller_amount: discountSellerAmount,
                sme_warehouse_id: isAutoRouting == 1 ? null : String(values[ORDER_V2_KEYS.sme_warehouse_step1]?.value),
                unit: _smeVariant?.unit,
                is_combo: _smeVariant?.is_combo,
                is_gift: _variant?.is_gift ? 1 : 0,
                combo_item: _smeVariant?.combo_items?.map(item => {
                    const comboDetail = comboItemsView?.find(
                        _ => String(_?.combo_item?.id) === String(item?.combo_item?.id)
                    );
                    const list_expiry = Array.isArray(comboDetail?.list_expiry)
                        ? comboDetail?.list_expiry?.map(expiry => ({
                            date_expiry: expiry?.date_expiry,
                            quantity: Number(expiry?.quantity || 0),
                        }))
                        : [];

                    return {
                        ...(comboDetail?.id ? { id: Number(comboDetail?.id) } : {}),
                        ...(comboDetail?.list_expiry ? { list_expiry } : {}),
                        sme_variant_id: item?.combo_variant_id,
                        quantity_in_combo: item?.quantity,
                        sme_variant_sku: item?.combo_item?.sku
                    }
                }),
                weight: Number((getWeight(variant) / 1000).toFixed(2)),
                length: Number(getLength(variant) || 0),
                width: Number(getWidth(variant) || 0),
                height: Number(getHeight(variant) || 0),
                voucher_seller_amount: voucherApplied?.discount_price || 0,
                ref_id
            }
        })
    }
    return res
}

export const get_sc_variant_id_from_item = (variant) => {
    const _variant = variant?.variant
    const isSc = !!variant?.is_sc
    const sc_variant_id = isSc ? _variant?.id : null
    return sc_variant_id
}

export const get_sme_variant_id_from_item = (variant) => {
    const _variant = variant?.variant
    const _smeVariant = variant?.is_sc ? variant?._sme_variant_linked : _variant
    const sme_variant_id = _smeVariant?.id
    return sme_variant_id
}

const gen_item_ref_id = (sme_variant_id, index) => {
    return sme_variant_id + "_" + index + "_" + Date.now();
}
export const get_key_map_order_item_with_ref_id = (sme_variant_id, is_gift) => { return `${is_gift ? "gift_" : ""}${sme_variant_id}` }
const get_base_voucher_payload = (voucher, apply_to) => {
    return {
        apply_items: [],
        apply_to,
        code: voucher?.code || null,
        discount_percent: null,
        discount_price: voucher?.discount_price || null,
        discount_value: voucher?.discount_value,
        end_date: voucher?.end_date,
        promotion_id: voucher?.id || null,
        title: voucher?.title,
        cond_min_order_amount: null,
    }
}

export const get_createOrder_order_promotion = (values, orderItems) => {
    const voucherProduct = values[key_voucher_product];
    const voucherOrder = values[key_voucher_order];
    const __ = []
    if (!!voucherOrder) __.push(get_base_voucher_payload(voucherOrder, TYPE_ORDER))
    if (!!voucherProduct) __.push({
        ...get_base_voucher_payload(voucherProduct, TYPE_PRODUCT),
        apply_items: (voucherProduct?.apply_items || [])?.map(item => {
            const key_ref_id = get_key_map_order_item_with_ref_id(item?.sme_product_variant_id, false) // không áp promotion cho quà
            let ref_id = values?.mapOrderItemWithRefId?.[key_ref_id];
            if (!ref_id) {
                // vì không áp cho quà nên tạm xử lý như này;
                ref_id = orderItems?.find(v => {
                    return !v?.is_gift && item?.sme_product_variant_id == v?.sme_variant_id
                })?.ref_id
            }

            return {
                discount_price: item?.discount_price,
                sc_variant_id: item?.sc_variant_id,
                sme_product_variant_id: item?.sme_product_variant_id,
                discount_percent: null,
                ref_order_item_id: ref_id,
            }
        }),
    })
    const res = {
        promotions: __
    }
    console.log('get_createOrder_order_promotion', res)
    return res
}

export const getDefaultWh = (whs) => {
    let smeWarehouseDefault = whs?.find(wh => wh?.isDefault);
    if (!smeWarehouseDefault) smeWarehouseDefault = whs?.find(wh => !!wh)
    return smeWarehouseDefault
}

export const getTotalDiscount = (_variantsOrder, values) => {
    const totalDiscount = _variantsOrder?.reduce((result, item) => {
        const variant = item?.variant
        const orderItemId = item?.id;
        const [variantDiscountUnit, variantPrice, variantQuantity, variantDiscount] = [
            values[key_unit(false, variant?.id, orderItemId)] || 0,
            values[key_price(false, variant?.id, orderItemId)],
            values[key_quantity(false, variant?.id, orderItemId)] || 1,
            values[key_discount(false, variant?.id, orderItemId)] || 0,
        ]
        let discounts;
        if (variantDiscountUnit?.value) {
            discounts = variantQuantity * Math.round((variantDiscount * variantPrice) / 100)
        } else {
            discounts = variantQuantity * variantDiscount
        };
        result += discounts
        return result
    }, 0);

    return totalDiscount
}

export const getTotalProductQuantity = (_variantsOrder, values) => {
    const _totalProductQuantity = _variantsOrder?.reduce((result, item) => {
        const variant = item?.variant
        const orderItemId = item?.id;
        const variantQuantity = values[key_quantity(variant?.is_gift, variant?.id, orderItemId)] || 0;
        result += variantQuantity
        return result
    }, 0);

    return _totalProductQuantity
}

export const getTotalPriceVariant = (_variantsOrder, values) => {
    const totalPrice = _variantsOrder?.reduce((result, item) => {
        const variant = item?.variant
        const orderItemId = item?.id;
        const [variantQuantity, variantPrice] = [
            values[key_quantity(false, variant?.id, orderItemId)] || 0,
            values[key_price(false, variant?.id, orderItemId)],
        ];
        result += (variantQuantity * variantPrice)
        return result
    }, 0);

    return totalPrice
}

export const getPayloadPromotion = (values, promotion_ids, _variantsOrder) => {
    // sửa hàm này thì phải check lại get_init_promotion
    const totalDiscountVariant = getTotalDiscount(_variantsOrder, values)
    const totalPriceVariant = getTotalPriceVariant(_variantsOrder, values)
    const totalQuantityVariant = getTotalProductQuantity(_variantsOrder, values)

    return {
        promotion_ids,
        order_info: {
            connector_channel_code: values[ORDER_V2_KEYS.channel]?.value,
            crm_customer_id: values[customer_recipient_address]?.crm_customer_id,
            crm_unified_id: values[customer_unit]?.id,
            discounted_price: totalPriceVariant - totalDiscountVariant,
            list_item: _variantsOrder?.map((v) => {
                const _variant = v?.variant
                const isSc = !!v?.is_sc
                const _smeVariant = isSc ? v?._sme_variant_linked : _variant
                const _is_gift = _variant?.is_gift;
                const orderItemId = v?.id;
                const _key_price = key_price(_is_gift, _variant?.id, orderItemId)
                const _key_quantity = key_quantity(_is_gift, _variant?.id, orderItemId)
                const _key_discount = key_discount(_is_gift, _variant?.id, orderItemId)
                const [variantPrice, variantDiscount, amount] = [
                    values[_key_price],
                    values[_key_discount],
                    values[_key_quantity]
                ]

                return {
                    amount,
                    discounted_price: variantPrice - variantDiscount,
                    original_price: variantPrice,
                    sc_product_id: isSc ? _variant?.product?.id : null,
                    sc_variant_id: isSc ? _variant?.id : null,
                    sme_product_id: _smeVariant?.sme_catalog_product?.id,
                    sme_product_variant_id: _smeVariant?.id,
                }
            }),
            order_at: dayjs(values[ORDER_V2_KEYS.order_at]).unix(),
            original_price: totalPriceVariant,
            product_quantity: totalQuantityVariant,
            product_type: values[ORDER_V2_KEYS.store]?.sale_type == STORE_OFFLINE ? TYPE_SME : (values[ORDER_V2_KEYS.store]?.sale_type == STORE_ONLINE ? TYPE_SC : null),
            store_id: values[ORDER_V2_KEYS.store]?.value
        }
    }
}

export const get_price = (values, _variant_id, _is_gift, orderItemId) => {
    if (!!_is_gift) return 0
    const u = values[key_unit(false, _variant_id, orderItemId)]
    const p = +values[key_price(false, _variant_id, orderItemId)]
    const q = +values[key_quantity(false, _variant_id, orderItemId)]
    const d = +values[key_discount(false, _variant_id, orderItemId)]
    if (u?.value) {
        return q * (p - Math.round((d * p) / 100))
    } else {
        return q * (p - d)
    };
}

export const check_invalid = (is_gift, values, key, variant_id, value, orderItemId) => {
    if (!!is_gift) return false;
    const _price = get_price({ ...values, [key]: value }, variant_id, false, orderItemId)
    return _price > MAX_NUMBER
}

export const getLogisticStatusName = (status) => {
    const statusMap = {
        LOGISTICS_PENDING: 'Chờ tạo vận đơn',
        LOGISTICS_CREATED: 'Đã tạo vận đơn',
        LOGISTICS_CANCELED: 'Đã hủy',
        LOGISTICS_PICKUP_DONE: 'Đã lấy hàng',
        LOGISTICS_PICKUP_FAILED: 'Lấy hàng thất bại',
        LOGISTICS_READY: 'Đang xử lý',
        LOGISTICS_LOST: 'Mất hàng',
        LOGISTICS_DELIVERY_DONE: 'Giao thành công',
        LOGISTICS_DELIVERY_FAILED: 'Giao thất bại',
        LOGISTICS_RETURING: 'Đang hoàn hàng',
        LOGISTICS_RETURNING_FAILED: 'Hoàn hàng thất bại',
        LOGISTICS_RETURNED: 'Hoàn hàng thành công',
    };

    return statusMap[status] || status;
};