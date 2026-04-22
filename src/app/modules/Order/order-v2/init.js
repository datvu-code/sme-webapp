import dayjs from 'dayjs';
import client from '../../../../apollo';
import query_lsLoyaltyProgram from '../../../../graphql/query_lsLoyaltyProgram';
import query_mktProcessPromotions from '../../../../graphql/query_mktProcessPromotions';
import query_scGetProductVariants2 from '../../../../graphql/query_scGetProductVariants2';
import query_sme_catalog_product_variant_order_create from '../../../../graphql/query_sme_catalog_product_variant_order_create';
import { TYPE_ORDER, TYPE_PRODUCT, TYPE_SC, TYPE_SME } from '../../Marketing/promotion/promotion-helper';
import { OPTIONS_LOGISTIC_PICKUP, OPTIONS_PAYMENT_METHOD, OPTIONS_TYPE_DELIVERY, OPTIONS_UNIT } from '../order-manual/OrderManualHelper';
import { ORDER_V2_KEYS, STORE_OFFLINE, STORE_ONLINE, customer_recipient_address, customer_unit, key_discount, key_id, key_price, key_quantity, key_unit, key_voucher_order, key_voucher_product, loyalty_earn, loyalty_redeem } from './scripts';
import { OPTIONS_RULE_CHECK } from './useOrderV2';
import { get_key_map_order_item_with_ref_id } from './helpers';
import query_crmFindCustomerUnified2 from '../../../../graphql/query_crmFindCustomerUnified2';
import query_crmGetRecipientAddressByUnified2 from '../../../../graphql/query_crmGetRecipientAddressByUnified2';
import { SOURCE } from '../source';
import query_crmFindCustomer2 from '../../../../graphql/query_crmFindCustomer2';

export const get_init_section_info_customer = async (detail) => {
    let unified_id = detail?.customer?.unified_id;
    const customer_id = detail?.customer_id;

    if (!unified_id) {
        const { data: dataCustomer } = await client.query({
            query: query_crmFindCustomer2,
            variables: { sc_customer_id: customer_id },
            fetchPolicy: "network-only",
        });

        unified_id = dataCustomer?.crmFindCustomer?.crmCustomerUnified?.id;

        if (!unified_id) {
            const detailCustomer = detail?.customer;
            const detailCustomerRecipientAddress = detail?.customerRecipientAddress;
            return {
                [customer_unit]: detailCustomer
                    ? {
                        ...detailCustomer,
                        sc_customer_id: detailCustomer?.id,
                        birthday: detailCustomer?.birthdate
                            ? dayjs.unix(detailCustomer.birthdate).format("YYYY-MM-DD")
                            : null,
                        name: detailCustomer?.full_name,
                        ref_customer_id: detailCustomer?.ref_id,
                    }
                    : null,
                [customer_recipient_address]: detailCustomerRecipientAddress
                    ? {
                        ...detailCustomerRecipientAddress,
                        sc_recipient_address_id: detailCustomerRecipientAddress?.id,
                        district_name: detailCustomerRecipientAddress?.district,
                        address: detailCustomerRecipientAddress?.full_address,
                        name: detailCustomerRecipientAddress?.full_name,
                        province_code: detailCustomerRecipientAddress?.state_code,
                        province_name: detailCustomerRecipientAddress?.state,
                        wards_name: detailCustomerRecipientAddress?.ward,
                    }
                    : null,
                customer_processed: true,
            };
        }
    }

    const { data: dataUnified } = await client.query({
        query: query_crmFindCustomerUnified2,
        variables: { id: unified_id },
        fetchPolicy: "network-only",
    });

    const unifiedCustomer = dataUnified?.crmFindCustomerUnified || {};

    const { data: dataRecipientAddressByUnified } = await client.query({
        query: query_crmGetRecipientAddressByUnified2,
        variables: {
            unified_id,
            per_page: 1000,
            page: 1,
        },
        fetchPolicy: "network-only",
    });

    const recipientAddressByUnified =
        dataRecipientAddressByUnified?.crmGetRecipientAddressByUnified?.data || [];

    let _customer = null;
    const detailCustomer = detail?.customer;

    if (detailCustomer) {
        _customer = {
            ...detailCustomer,
            crmCustomerRecipientAddress: recipientAddressByUnified,
            sc_customer_id: detailCustomer?.id,
            id: unifiedCustomer?.id,
            birthday: detailCustomer?.birthdate
                ? dayjs.unix(detailCustomer.birthdate).format("YYYY-MM-DD")
                : null,
            name: detailCustomer?.full_name,
            ref_customer_id: detailCustomer.ref_id,
            customer_code: unifiedCustomer?.customer_code,
        };
    }

    let _customer_recipient_address = null;
    const detailCustomerRecipientAddress = detail?.customerRecipientAddress;

    if (detailCustomerRecipientAddress) {
        const customerRecipientAddress =
            unifiedCustomer?.crmCustomerRecipientAddress?.find(
                (_) => _?.sc_recipient_address_id == detail?.recipient_address_id
            ) || {};

        _customer_recipient_address = {
            ...detailCustomerRecipientAddress,
            sc_recipient_address_id: detailCustomerRecipientAddress?.id,
            id: customerRecipientAddress?.id,
            district_name: detailCustomerRecipientAddress?.district,
            address: detailCustomerRecipientAddress?.full_address,
            name: detailCustomerRecipientAddress?.full_name,
            province_code: detailCustomerRecipientAddress?.state_code,
            province_name: detailCustomerRecipientAddress?.state,
            wards_name: detailCustomerRecipientAddress?.ward,
        };
    }

    return {
        [customer_unit]: _customer,
        [customer_recipient_address]: _customer_recipient_address,
        customer_processed: true,
    };
};


export const get_init_section_info_customer_view = (detail) => {
    return {
        [customer_unit]: detail?.customer,
        [customer_recipient_address]: detail?.customerRecipientAddress,
    }
}

export const get_init_section_info_payment = (detail) => {
    const paymentTransactions = detail?.paymentTransactions || [];
    return {
        [ORDER_V2_KEYS.payment_method_step2]: OPTIONS_PAYMENT_METHOD?.find(item => item?.value == detail?.payment_method),
        [ORDER_V2_KEYS.paid_at_step2]: detail?.paid_at,
        [ORDER_V2_KEYS.payment_transaction_code_step2]: detail?.payment_transaction_code,
        [ORDER_V2_KEYS.paid_price]: detail?.paid_price,
        [ORDER_V2_KEYS.is_paid]: detail?.is_paid,
        [ORDER_V2_KEYS.payment_transaction]: paymentTransactions.map(transaction => ({
            ...transaction,
            created_at: transaction?.created_at,
        })),
    }
}

export const get_init_section_transport_config = (detail, optionsShippingUnit, isCopy) => {
    const lp = detail?.logisticsPackages?.[0]
    return {
        [ORDER_V2_KEYS.p_delivery_method]: OPTIONS_LOGISTIC_PICKUP.find(_ => _.value == detail?.p_delivery_method),
        [ORDER_V2_KEYS.package_weight_step2]: lp?.package_weight,
        [ORDER_V2_KEYS.shipping_type]: isCopy ? OPTIONS_TYPE_DELIVERY[1].value : lp?.shipping_type,
        [ORDER_V2_KEYS.package_length_step2]: lp?.package_length,
        [ORDER_V2_KEYS.package_width_step2]: lp?.package_width,
        [ORDER_V2_KEYS.package_height_step2]: lp?.package_height,
        [ORDER_V2_KEYS.shipping_rule_check]: OPTIONS_RULE_CHECK.find(_ => _.value == lp?.shipping_rule_check),
        [ORDER_V2_KEYS.shipping_carrier]: isCopy ? null : optionsShippingUnit?.find(item => item?.value == lp?.shipping_carrier),
        [ORDER_V2_KEYS.self_shipping_fee]: isCopy ? 0 : (lp?.shipping_type != 2 ? detail?.shipping_original_fee : 0),
        [ORDER_V2_KEYS.tracking_number]: isCopy ? null : lp?.tracking_number,
        [ORDER_V2_KEYS.s3_document]: isCopy ? null : detail.logisticsPackages?.[0]?.s3_document,
        [ORDER_V2_KEYS.logistics_status]: detail.logisticsPackages?.[0]?.logistics_status,
        [ORDER_V2_KEYS.source]: isCopy ? SOURCE.MANUAL : detail?.source,
        [ORDER_V2_KEYS.cod]: isCopy ? detail?.paid_price || 0 : lp?.cod || 0,
        [ORDER_V2_KEYS.logisticProviderLogs]: detail?.logisticProviderLogs,
        logisticsPackages: detail?.logisticsPackages,
        created_at: lp?.logisticProviderShop?.created_at,
        pack_status: lp?.pack_status,
        warehouse_bill_code: detail?.logisticsPackages?.[0]?.warehouse_bill_code,
        current_logistic: isCopy ? null : (lp?.shipping_type == OPTIONS_TYPE_DELIVERY[1].value && !!lp?.logistic_provider_connected_id) ?
            {
                date_delivery_id: lp?.date_delivery_id,
                date_delivery_shift: lp?.date_delivery_shift,
                date_pick_shift: lp?.date_pick_shift,
                delivery_work_shift: lp?.delivery_work_shift,
                logistic_provider_shop_id: lp?.logistic_provider_shop_id,
                shop_id: lp?.logisticProviderShop?.shop_id,
                logo_logistic_provider: lp?.logo_logistic_provider,
                pick_shift_id: lp?.pick_shift_id,
                pick_work_shift: lp?.pick_work_shift,
                price: detail?.shipping_original_fee,
                shipping_carrier: lp?.shipping_carrier,
                station_id: lp?.station_id,
                shipping_service_adds: (lp?.coShippingServiceAdds || [])?.map(sa => ({ price: sa?.price, service: sa?.service })),
                shipping_service: lp?.shipping_service,
                logistic_provider_connected_id: lp?.logistic_provider_connected_id,
            }
            : null,
        package_id: lp?.id,
        edit_enable_transport_unit: detail?.p_delivery_method != null// check field này vì nếu có thông tin vận chuyển thì có field này
    }
}

export const get_init_section_info_order = (detail, users, isCopy, isAfterSale) => {
    return {
        [ORDER_V2_KEYS.marketing_staff]: users?.find(u => u?.value == detail?.marketing_staff),
        [ORDER_V2_KEYS.staff]: users?.find(u => u?.value == detail?.sales_person),
        [ORDER_V2_KEYS.ship_expired_at]: isCopy ? null : (!!detail?.ship_expired_at ? new Date(detail?.ship_expired_at * 1000) : null),
        [ORDER_V2_KEYS.order_at]: isCopy ? new Date() : (!!detail?.order_at ? new Date(detail?.order_at * 1000) : null),
        [ORDER_V2_KEYS.utm]: detail?.utm || '',
        [ORDER_V2_KEYS.related_order]: isCopy || isAfterSale ? detail?.ref_id : detail?.related_order,
        related_order_id: detail?.related_order_id,
        [ORDER_V2_KEYS.gen_id]: isCopy ? null : detail?.is_auto_gen_ref_id,
        [ORDER_V2_KEYS.ref_id]: isCopy ? null : detail?.ref_id,
        [ORDER_V2_KEYS.is_kol]: detail?.is_kol || 0,
        order_id: detail?.id,
        returnOrder: detail?.returnOrder,
    }
}

export const get_init_section_info_product_1 = (detail, stores, channels, warehouse) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    return {
        [ORDER_V2_KEYS.channel]: channels?.find(c => c?.value == detail?.connector_channel_code),
        [ORDER_V2_KEYS.store]: stores?.find(s => s?.value == detail?.store_id),
        [ORDER_V2_KEYS.sme_warehouse_step1]: warehouse,
        [ORDER_V2_KEYS.sme_note]: detail?.sme_note,
        [ORDER_V2_KEYS.message_to_seller]: detail?.message_to_seller,
        [ORDER_V2_KEYS.attachments]: (detail?.attachments ?? []).map(attach => ({ source: attach.source, name: attach.name })),
        [ORDER_V2_KEYS.tags]: (detail?.logisticsPackages?.[0]?.tags || [])?.map(__ => ({ value: __?.id, label: __?.name })),
        [ORDER_V2_KEYS.order_package]: {
            ...logisticsPackage,
            data: detail?.orderItems?.map(item => ({ ...item, is_old_order: detail.is_old_order })),
            orderId: detail?.id,
            title: `Mã vận đơn: ${logisticsPackage?.tracking_number || '--'}`,
            trackingNumber: logisticsPackage?.tracking_number || '--',
            package_id: logisticsPackage?.id,
        }

    }
}

export const get_init_section_info_product_2 = async (detail, isAfterSale, isCopy) => { // hàm này dùng cả ở bên ReturnedOrder
    const _orderItems = detail?.orderItems || []
    const sc_variant_ids = _orderItems?.map(_ => _?.sc_variant_id)?.filter(Boolean)
    const ref_variant_ids = _orderItems
        ?.filter(_ => !_?.sc_variant_id && !_?.sme_variant_id && _?.ref_variant_id)
        ?.map(_ => _?.ref_variant_id)
        ?.filter(Boolean) || []

    let _scVariant = []
    if (!!sc_variant_ids.length) {
        const { data: scVariants } = await client.query({
            query: query_scGetProductVariants2,
            variables: { variant_ids: sc_variant_ids },
            fetchPolicy: "network-only",
        });
        _scVariant = [..._scVariant, ...(scVariants?.scGetProductVariants?.variants || [])]
    }
    if (ref_variant_ids.length > 0) {
        const { data: scVariants } = await client.query({
            query: query_scGetProductVariants2,
            variables: { ref_variants: ref_variant_ids },
            fetchPolicy: "network-only",
        });
        _scVariant = [..._scVariant, ...(scVariants?.scGetProductVariants?.variants || [])]
    }
    // const isFallbackScFromOrderItems = !sc_variant_ids.length && !ref_variant_ids.length

    const sme_variant_ids = _orderItems?.map(_ => _?.sme_variant_id)?.filter(Boolean)
    console.log("🚀 ~ get_init_section_info_product_2 ~ sme_variant_ids:", sme_variant_ids)
    let _smeVariants = []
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
    const _values = {}
    const _variantsOrder = []
    const _variantsGift = []
    let totalPriceVariant = 0;
    let totalDiscountVariant = 0
    const mapOrderItemWithRefId = {} // field này để cache lại ref_id cho item tránh trường hợp nó bị xoá xong thêm lại, chỉ cần phân biệt là quà hay không, kèm với id hàng hoá bên kho
    _orderItems.forEach(_item => {
        let is_gift = _item?.is_gift
        // Nếu là quà tặng và là hàng hoá sàn (sc_variant_id) hoặc ref_variant_id thì coi là hàng hoá sàn bình thường
        if (
            (is_gift && _item?.sc_variant_id) ||
            (is_gift && _item?.ref_variant_id)
        ) {
            is_gift = false
        }
        totalPriceVariant += (_item?.original_price || 0)
        totalDiscountVariant += (_item?.discount_seller_amount || 0)
        try {
            // if (!_item?.sme_variant_id) throw `order item ${_item?.id} dont have sme_variant_id!`
            if (!is_gift) {
                const _sme = _smeVariants.find(_ => _?.id == _item?.sme_variant_id);
                if (!!_item?.sc_variant_id) {
                    const _scFound = _scVariant?.find(_ => _?.id == _item?.sc_variant_id)
                    const _sc = {
                        id: _item?.sc_variant_id,
                        ref_id: _item?.ref_variant_id,
                        name: _item?.variant_name,
                        sku: _item?.variant_sku,
                        sme_product_variant_id: _item?.sme_variant_id,
                        sc_product_attributes_value: null,
                        product: {
                            id: _item?.sc_product_id,
                            ref_id: _item?.ref_product_id,
                            name: _item?.product_name,
                            productAssets: (_scFound?.product?.productAssets || []).slice(0, 1),
                            productVariantAttributes: [],
                            variantAttributeValues: [],
                        }
                    }
                    
                    // Xử lý combo_items_view cho sản phẩm sàn (nếu có hàng hóa kho liên kết và là combo) để có thể action cho sản phẩm bên trong combo
                    let combo_items_view = null;
                    if (_sme?.combo_items?.length > 0 && _item?.comboItems?.length > 0) {
                        combo_items_view = _sme?.combo_items?.map(ci => {
                            const match = _item?.comboItems?.find(
                                c => c?.sme_variant_id === ci?.combo_item?.id
                            )
                            return match
                                ? {
                                    ...ci,
                                    show_change_inventory_location: match.show_change_inventory_location,
                                    list_expiry: match.list_expiry,
                                    id: match.id
                                }
                                : ci
                        });
                    }
                    
                    _variantsOrder.push({
                        variant: {
                            ..._sc,
                            ...(!!_item?.is_gift ? { is_gift: true, gift_logic_source: _item?.gift_logic_source } : {})
                        },
                        is_sc: true,
                        _sme_variant_linked: combo_items_view 
                            ? { ..._sme, combo_items_view } 
                            : _sme,
                        show_unlink: !!_item?.show_unlink,
                        show_link: !!_item?.show_link,
                        show_remove_gift: !!_item?.show_remove_gift,
                        show_change_inventory_location: !!_item?.show_change_inventory_location,
                        list_expiry: _item?.list_expiry,
                        quantity_purchased: _item?.quantity_purchased,
                        id: _item?.id,
                        warehouse_error_message: _item?.warehouse_error_message,
                        warehouse_error_code: _item?.warehouse_error_code,
                        warehouse_step: _item?.warehouse_step,
                    })
                }
                else if (!!_item?.sme_variant_id) {
                    // Map combo_items (id from _sme) <-> comboItems (sme_variant_id from _item?.comboItems) mục đích để action cho sản phẩm bên trong combo
                    let combo_items_view = _sme?.combo_items?.map(ci => {
                        const match = _item?.comboItems?.find(
                            c => c?.sme_variant_id === ci?.combo_item?.id
                        )
                        return match
                            ? {
                                ...ci,
                                show_change_inventory_location: match.show_change_inventory_location,
                                list_expiry: match.list_expiry,
                                id: match.id
                            }
                            : ci
                    });
                    _variantsOrder.push({
                        variant: {
                            ..._sme,
                            ...(_sme?.product ? _sme?.product : 
                                {
                                    product: {
                                        id: _item?.sc_product_id,
                                        name: _item?.product_name,
                                        sku: _item?.variant_sku,
                                        variant_name: _item?.variant_name,
                                        ref_id: _item?.ref_product_id,
                                        productVariantAttributes: _item?.productVariantAttributes,
                                        productAssets: [
                                            {
                                                position: _item?.variant_image_position,
                                                sme_url: _item?.variant_image,
                                            }
                                        ],
                                    }
                                }
                            ),
                            // name: _item?.variant_name,
                            // ...(!_sme?.sme_catalog_product ? {
                            //     sme_catalog_product: {
                            //         id: _item?.sme_product_id,
                            //         name: _item?.product_name,
                            //         sku: _item?.variant_sku,
                            //     }
                            // } : {}),
                            ...(!_sme?.sme_catalog_product_variant_assets?.length && !!_item?.variant_image ? {
                                sme_catalog_product_variant_assets: [
                                    { asset_url: _item?.variant_image }
                                ]
                            } : {}),
                            // sku: _item?.variant_sku,
                            combo_items_view
                        },
                        show_unlink: !!_item?.show_unlink,
                        show_link: !!_item?.show_link,
                        show_remove_gift: !!_item?.show_remove_gift,
                        show_change_inventory_location: !!_item?.show_change_inventory_location,
                        list_expiry: _item?.list_expiry,
                        quantity_purchased: _item?.quantity_purchased,
                        id: _item?.id,
                        warehouse_error_message: _item?.warehouse_error_message,
                        warehouse_error_code: _item?.warehouse_error_code,
                        warehouse_step: _item?.warehouse_step,
                    })
                }
                else if (_item?.ref_variant_id) {
                    const _scFound = _scVariant?.find(_ => _?.ref_id == _item?.ref_variant_id)
                    const _sc = {
                        id: _item?.sc_variant_id,
                        ref_id: _item?.ref_variant_id,
                        name: _item?.variant_name,
                        sku: _item?.variant_sku,
                        sme_product_variant_id: _item?.sme_variant_id,
                        sc_product_attributes_value: null,
                        product: {
                            id: _item?.sc_product_id,
                            ref_id: _item?.ref_product_id,
                            name: _item?.product_name,
                            productAssets: (_scFound?.product?.productAssets || []).slice(0, 1),
                            productVariantAttributes: [],
                            variantAttributeValues: [],
                        }
                    }
                    if (_sc) {
                        _variantsOrder.push({
                            variant: {
                                ..._sc,
                                ...(!!_item?.is_gift ? { is_gift: true, gift_logic_source: _item?.gift_logic_source } : {})
                            },
                            is_ref: true,
                            is_sc: true,
                            _sme_variant_linked: _sme,
                            show_unlink: !!_item?.show_unlink,
                            show_link: !!_item?.show_link,
                            show_remove_gift: !!_item?.show_remove_gift,
                            show_change_inventory_location: !!_item?.show_change_inventory_location,
                            list_expiry: _item?.list_expiry,
                            quantity_purchased: _item?.quantity_purchased,
                            id: _item?.id,
                            warehouse_error_message: _item?.warehouse_error_message,
                            warehouse_error_code: _item?.warehouse_error_code,
                            warehouse_step: _item?.warehouse_step,
                        })
                    }
                }
            }

            else {
                const _gift = _smeVariants.find(_ => _?.id == _item?.sme_variant_id)
                if (!!_gift) {
                    // Keep combo item ids in edit mode for gift combo products.
                    const combo_items_view = _gift?.combo_items?.map(ci => {
                        const match = _item?.comboItems?.find(
                            c => c?.sme_variant_id === ci?.combo_item?.id
                        )
                        return match
                            ? {
                                ...ci,
                                show_change_inventory_location: match.show_change_inventory_location,
                                list_expiry: match.list_expiry,
                                id: match.id
                            }
                            : ci
                    });
                    _variantsGift.push({
                        variant: {
                            ..._gift,
                            ...(combo_items_view ? { combo_items_view } : {}),
                            is_gift: true,
                            order_item_id: _item?.id,
                            gift_logic_source: _item?.gift_logic_source
                        },
                        show_change_inventory_location: !!_item?.show_change_inventory_location,
                        list_expiry: _item?.list_expiry,
                        quantity_purchased: _item?.quantity_purchased,
                        id: _item?.id,
                        warehouse_error_message: _item?.warehouse_error_message,
                        warehouse_error_code: _item?.warehouse_error_code,
                        warehouse_step: _item?.warehouse_step,
                    })
                }
            }
        }
        catch (e) {
            console.error(e)
        }

        const _variant_id = is_gift ? _item?.sme_variant_id : (_item?.sc_variant_id || _item?.sme_variant_id || _item?.ref_variant_id)
        _values[key_id(is_gift, _variant_id, _item?.id)] = _item?.id;
        _values[key_price(is_gift, _variant_id, _item?.id)] = isAfterSale ? 0 : is_gift ? 0 : (!!_item?.original_price ? _item?.original_price / _item?.quantity_purchased : 0)
        _values[key_discount(is_gift, _variant_id, _item?.id)] = isAfterSale ? 0 : is_gift ? 0 : (!!_item?.discount_seller_amount ? _item?.discount_seller_amount / _item?.quantity_purchased : 0)
        _values[key_unit(is_gift, _variant_id, _item?.id)] = OPTIONS_UNIT[0]
        _values[key_quantity(is_gift, _variant_id, _item?.id)] = _item?.quantity_purchased
        mapOrderItemWithRefId[get_key_map_order_item_with_ref_id(_item?.sme_variant_id, is_gift)] = _item?.ref_id
    })

    const promotion_seller_amount = detail?.promotion_seller_amount || 0
    console.log("🚀 ~ get_init_section_info_product_2 ~ _variantsOrder:", _variantsOrder)

    return {
        _itemValues: _values,
        _values: {
            [ORDER_V2_KEYS.promotion_seller_amount]: promotion_seller_amount,
            promotion_seller_amount_step2_unit: OPTIONS_UNIT[0],
            promotion_seller_amount_percent: (totalPriceVariant - totalDiscountVariant) == 0 ? 0 : Math.round(promotion_seller_amount / (totalPriceVariant - totalDiscountVariant) * 100),
            mapOrderItemWithRefId
        },
        _variantsGift, _variantsOrder
    }
}

export const get_init_checkout_unit = (detail, isAfterSale, isCopy, shipping_config_fee_store) => {
    const has_shipping_config_fee = (detail?.source == SOURCE.WEB || detail?.source == SOURCE.SOCIAL) ? 1 : detail?.has_shipping_config_fee || 0;
    const shipping_fee_gap = detail?.shipping_fee_gap || 0;
    const shipping_config_fee = isAfterSale ? 0 :
        (isCopy
            ? (shipping_config_fee_store ? shipping_config_fee_store : detail?.shipping_config_fee)
            : (detail?.shipping_config_fee || 0));
    const isManual = detail?.source === SOURCE.MANUAL;
    const shipping_discount_seller_fee = isAfterSale 
        ? 0 
        : (isManual 
            ? (detail?.shipping_discount_seller_fee || 0)
            : ((detail?.shipping_discount_seller_fee || 0) + 
               (detail?.shipping_discount_platform_fee || 0) + 
               (detail?.shipping_fee_discount_from_3pl || 0))
        );
    const fee_logistic = isAfterSale ? 0 : detail?.shipping_original_fee || 0;

    return {
        [ORDER_V2_KEYS.shipping_discount_seller_fee]: shipping_discount_seller_fee,
        [ORDER_V2_KEYS.has_shipping_config_fee]: has_shipping_config_fee,
        [ORDER_V2_KEYS.shipping_fee_gap]: shipping_fee_gap,
        [ORDER_V2_KEYS.shipping_config_fee]: shipping_config_fee,
        shipping_discount_seller_fee_step2_unit: OPTIONS_UNIT[0],
        shipping_discount_seller_fee_percent: (fee_logistic == 0 || shipping_config_fee == 0) ? 0 : Math.round((shipping_discount_seller_fee / shipping_config_fee) * 100),
        fixed_shipping_fee_value:
            !!detail &&
                detail?.logisticsPackages?.[0]?.pack_status != "draft" &&
                !isCopy
                ? detail?.shipping_original_fee - shipping_discount_seller_fee
                : undefined,
        [ORDER_V2_KEYS.logistic_shipping_fee]:
            isCopy ? shipping_config_fee : (detail?.logisticsPackages?.[0]?.shipping_type == 2 ? detail?.shipping_original_fee : 0), // mặc định clear đvvc nên phí vc thực tế = 0
        [ORDER_V2_KEYS.seller_coin_cash_back]: detail?.seller_coin_cash_back || 0,
        [ORDER_V2_KEYS.platform_discount]: detail?.platform_discount || 0,
        [ORDER_V2_KEYS.promotion_platform_amount]: detail?.promotion_platform_amount || 0,
    };
};


export const get_init_loyalty = async (detail) => {
    let loyaltyProgram = {};
    if (!!detail?.loyalty_id) loyaltyProgram = await client.query({
        query: query_lsLoyaltyProgram,
        variables: { id: detail?.loyalty_id }
    })
    return {
        [loyalty_redeem]: {
            id: detail?.loyalty_id,
            point: detail?.loyalty_point,
            discount: detail?.loyalty_price,
            name: loyaltyProgram?.data?.lsLoyaltyProgram?.data?.name,
        },
        [loyalty_earn]: { point_earn: detail?.loyalty_point_earn }
    }
}

export const get_init_promotion = async (detail, crm_customer_id, sale_type, isAfterSale) => {
    const orderPromotions = detail?.orderPromotions || [];
    const promotion_ids = Array.from(new Set(orderPromotions?.map(_ => _?.promotion_id)?.filter(Boolean)))
    if (!promotion_ids?.length) return {};
    const orderItems = detail?.orderItems || [];
    let original_price = 0;
    let discount = 0;
    let quantity = 0;
    const list_item = orderItems.map(item => {
        if (!item?.is_gift) {
            const item_original_price = item?.original_price || 0
            const item_discount_price = item?.discount_seller_amount || 0
            const amount = item?.quantity_purchased || 0
            original_price += item_original_price;
            discount += item_discount_price
            quantity += amount
            return {
                amount,
                discounted_price: isAfterSale ? 0 : !amount ? 0 : (item_original_price - item_discount_price) / amount,
                original_price: isAfterSale ? 0 : !amount ? 0 : item_original_price / amount,
                sc_product_id: item?.sc_product_id,
                sc_variant_id: item?.sc_variant_id,
                sme_product_id: item?.sme_product_id,
                sme_product_variant_id: item?.sme_variant_id,
            }
        }
    })
    // phải giống với output của getPayloadPromotion
    const payload = {
        promotion_ids: promotion_ids,
        order_info: {
            connector_channel_code: detail?.connector_channel_code,
            crm_customer_id,
            discounted_price: original_price - discount,
            list_item: list_item,
            order_at: detail?.order_at,
            original_price: original_price,
            product_quantity: quantity,
            product_type: sale_type == STORE_OFFLINE ? TYPE_SME : (sale_type == STORE_ONLINE ? TYPE_SC : null),
            store_id: detail?.store_id
        }
    }

    const _vp = orderPromotions?.filter(_ => _?.apply_to == TYPE_PRODUCT); // vì bị trải phẳng nên phải làm như này
    const _vo = orderPromotions?.filter(_ => _?.apply_to == TYPE_ORDER);


    if (detail?.logisticsPackages?.[0]?.pack_status == "draft") {
        const verify = await client.query({
            query: query_mktProcessPromotions,
            variables: payload,
            fetchPolicy: "no-cache",
        })
        const __ = verify?.data?.mktProcessPromotions?.vouchers || [];
        const vp = __?.find(p => p?.id == _vp?.[0]?.promotion_id)
        const vo = __?.find(p => p?.id == _vo?.[0]?.promotion_id)
        return {
            [key_voucher_product]: vp,
            [key_voucher_order]: vo
        }
    }
    else {
        return {
            [key_voucher_product]: !!_vp?.length ? {
                apply_items: _vp?.map(item => {
                    const orderItem = orderItems?.find(_ => _?.id == item?.order_item_id)
                    return {
                        discount_price: item?.discount_price,
                        sc_variant_id: orderItem?.sc_variant_id,
                        sme_product_variant_id: orderItem?.sme_variant_id,
                    }
                }),
                can_use: 1,
                code: _vp[0]?.code,
                discount_price: _vp?.reduce((result, value) => {
                    return result + value?.discount_price
                }, 0),
                discount_value: _vp[0]?.discount_value,
                end_date: _vp[0]?.end_date,
                id: _vp[0]?.promotion_id,
                reason: "",
                title: _vp[0]?.title,
            } : null,
            [key_voucher_order]: !!_vo?.length ? {
                apply_items: [],
                can_use: 1,
                code: _vo[0]?.code,
                discount_price: _vo[0]?.discount_price,
                discount_value: _vo[0]?.discount_value,
                end_date: _vo[0]?.end_date,
                id: _vo[0]?.promotion_id,
                reason: "",
                title: _vo[0]?.title,
            } : null
        }
    }
}
