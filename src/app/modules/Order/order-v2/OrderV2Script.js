import React, { createContext, useContext, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { ORDER_V2_KEYS, TemplateField, customer_recipient_address, customer_unit } from './scripts';

const OrderV2ScriptContext = createContext({ scripts: {} });

function useOrderScript() {
    return useContext(OrderV2ScriptContext);
}

/** những gì được viết trong này phải tĩnh, nếu value động thì sẽ dùng function */
const OrderV2ScriptProvider = ({ children, _detail, isAfterSale, isView }) => {
    const { formatMessage } = useIntl()
    const [updatePackage, setUpdatePackage] = useState(null)
    const detail = useMemo(() => {
        if (!_detail)
            return _detail
        return {
            ..._detail,
            logisticsPackages: _detail?.logisticsPackages?.map(p => {
                if (p?.id == updatePackage?.id) return {
                    ...p,
                    ...updatePackage
                }
                return p
            })
        }
    }, [_detail, updatePackage])

    const scripts = useMemo(() => ({
        // section info order
        [ORDER_V2_KEYS.staff]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nhân viên bán hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_staff_editable(detail, isAfterSale) }),
        [ORDER_V2_KEYS.marketing_staff]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nhân viên marketing' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_marketing_staff_editable(detail) }),
        [ORDER_V2_KEYS.ship_expired_at]: new TemplateField({ label: formatMessage({ defaultMessage: 'Ngày dự kiến bàn giao ĐVVC' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_ship_expired_at_editable(detail) }),
        [ORDER_V2_KEYS.order_at]: new TemplateField({ label: formatMessage({ defaultMessage: 'Ngày phát sinh đơn' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_order_at_editable(detail) }),
        [ORDER_V2_KEYS.utm]: new TemplateField({ label: "UTM", placeholder: formatMessage({ defaultMessage: "Nhập link" }), disable: !check_utm_editable(detail) }),
        [ORDER_V2_KEYS.related_order]: new TemplateField({ label: formatMessage({ defaultMessage: 'Mã đơn liên quan' }), placeholder: formatMessage({ defaultMessage: "Nhập mã đơn" }), disable: !check_related_order_editable(detail) }),
        [ORDER_V2_KEYS.gen_id]: new TemplateField({ label: formatMessage({ defaultMessage: 'Mã đơn hàng' }), disable: !check_gen_id_editable(detail) }),
        [ORDER_V2_KEYS.ref_id]: new TemplateField({ disable: !check_ref_id_editable(detail) }),
        [ORDER_V2_KEYS.is_kol]: new TemplateField({ label: formatMessage({ defaultMessage: 'Đơn sản phẩm gửi KOC, KOL' }), disable: !check_is_kol_editable(detail, isView) }),
        [customer_unit]: new TemplateField({ disable: !check_section_info_customer_editable(detail, isView) }),
        [customer_recipient_address]: new TemplateField({ disable: !check_section_info_recipent_address_editable(detail, isView) }),

        // section product
        [ORDER_V2_KEYS.is_auto_routing]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Kho xử lý' }), disable: !check_auto_routing_editable(detail, isView) }),
        [ORDER_V2_KEYS.sme_warehouse_step1]: new TemplateField({ required: true, checkDisable: check_editable_sme_warehouse_step1, placeholder: formatMessage({ defaultMessage: 'Chọn kho xử lý' }), disable: !check_warehouse_editable(detail, isView) }),
        [ORDER_V2_KEYS.tracking_number]: new TemplateField({}),
        [ORDER_V2_KEYS.shipping_rule_check]: new TemplateField({}),
        [ORDER_V2_KEYS.channel]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Kênh bán' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_channel_editable(detail, isAfterSale, isView), }),
        [ORDER_V2_KEYS.store]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Gian hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_store_editable(detail, isAfterSale, isView) }),
        [ORDER_V2_KEYS.message_to_seller]: new TemplateField({ label: formatMessage({ defaultMessage: 'Khách hàng' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_message_to_seller_editable(detail) }),
        [ORDER_V2_KEYS.sme_note]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nội bộ' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_sme_note_editable(detail) }),
        [ORDER_V2_KEYS.attachments]: new TemplateField({ disable: !check_sme_note_editable(detail) }),
        [ORDER_V2_KEYS.tags]: new TemplateField({ label: formatMessage({ defaultMessage: 'Tag' }), placeholder: formatMessage({ defaultMessage: "Nhập tag" }), disable: !check_tags_editable(detail) }),
        add_variant_disable: !check_add_variant_editable(detail),
        add_gift_disable: !check_add_gift_editable(detail, isView),
        action_change_warehouse: check_action_change_warehouse(detail),
        action_auto_routing: check_action_auto_routing(detail),
        action_cancel_outbound: check_action_cancel_outbound(detail),
        action_recreate_outbound: check_action_recreate_outbound(detail),

        price_disable: !check_price_editable(detail, isAfterSale, isView),
        unit_disable: !check_unit_editable(detail, isView),
        discount_disable: !check_discount_editable(detail, isAfterSale, isView),
        quantity_disable: !check_quantity_editable(detail, isView),
        delete_disable: !check_delete_editable(detail),
        show_button_cancel_wms: check_show_button_cancel_wms(detail),

        // section payment
        [ORDER_V2_KEYS.payment_method_step2]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Phương thức thanh toán' }), placeholder: formatMessage({ defaultMessage: 'Chọn phương thức thanh toán' }), disable: !check_payment_method_editable(detail) }),
        [ORDER_V2_KEYS.paid_at_step2]: new TemplateField({ label: formatMessage({ defaultMessage: 'Thời gian thanh toán' }), placeholder: formatMessage({ defaultMessage: 'Chọn thời gian thanh toán' }), disable: !check_paid_at_editable(detail) }),
        [ORDER_V2_KEYS.payment_transaction_code_step2]: new TemplateField({ label: formatMessage({ defaultMessage: 'Mã giao dịch' }), placeholder: formatMessage({ defaultMessage: 'Nhập mã giao dịch' }), disable: !check_payment_transaction_code_editable(detail) }),
        [ORDER_V2_KEYS.s3_document]: new TemplateField({}),

        // section transport
        [ORDER_V2_KEYS.p_delivery_method]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Phương thức lấy hàng' }), placeholder: formatMessage({ defaultMessage: 'Chọn phương thức lấy hàng' }) }),
        [ORDER_V2_KEYS.shipping_type]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phương thức giao hàng' }) }),
        [ORDER_V2_KEYS.shipping_carrier]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Đơn vị vận chuyển' }), placeholder: formatMessage({ defaultMessage: 'Chọn đơn vị vận chuyển' }) }),
        [ORDER_V2_KEYS.self_shipping_fee]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phí vận chuyển' }), placeholder: formatMessage({ defaultMessage: 'Nhập phí vận chuyển' }) }),
        [ORDER_V2_KEYS.package_height_step2]: new TemplateField({}),
        [ORDER_V2_KEYS.package_length_step2]: new TemplateField({}),
        [ORDER_V2_KEYS.package_width_step2]: new TemplateField({}),
        [ORDER_V2_KEYS.package_weight_step2]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Trọng lượng kiện hàng' }), placeholder: formatMessage({ defaultMessage: 'Nhập trọng lượng kiện hàng' }) }),
        [ORDER_V2_KEYS.logistic_shipping_fee]: new TemplateField({}),
        [ORDER_V2_KEYS.shipping_discount_seller_fee]: new TemplateField({ disable: !check_shipping_discount_seller_fee_editable(detail, isView) }),
        [ORDER_V2_KEYS.shipping_discount_seller_fee_percent]: new TemplateField({ disable: !check_shipping_discount_seller_fee_editable(detail, isView) }),
        [ORDER_V2_KEYS.promotion_seller_amount]: new TemplateField({ disable: !check_promotion_seller_editable(detail, isView) }),
        [ORDER_V2_KEYS.promotion_seller_amount_percent]: new TemplateField({ disable: !check_promotion_seller_editable(detail, isView) }),
        [ORDER_V2_KEYS.cod]: new TemplateField({ label: formatMessage({ defaultMessage: 'COD' }), placeholder: formatMessage({ defaultMessage: 'Nhập tiền COD' }) }),
        check_shipping_config_fee_editable: !check_shipping_config_fee_editable(detail, isView),
        disable_transport: !check_transport_editable(detail),
        show_button_cancel_provider: check_show_button_cancel_provider(detail),

        show_button_confirm: check_show_button_confirm(detail),
        show_button_submit: check_show_button_submit(detail),
        system_package_number: detail?.logisticsPackages?.[0]?.system_package_number,
        pack_status: detail?.logisticsPackages?.[0]?.pack_status,
        order_status: detail?.status,
        shipment_param_need_load: detail?.shipment_param_need_load,
        show_button_draft: check_show_button_draft(detail),
        is_view: isView,
        is_edit: !!detail && !isView,
        edit: !!detail,
        enable: detail?.logisticsPackages?.[0]?.pack_status == "draft" || !detail,
        is_old_order: check_old_order(detail),
        show_link: check_show_link(detail),
    }), [detail])

    for (let k in ORDER_V2_KEYS) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            console.error(k)
        }
    }

    const value = { scripts, setUpdatePackage }
    return <OrderV2ScriptContext.Provider value={value}>
        {children}
    </OrderV2ScriptContext.Provider>
}

// https://upbasevn.sg.larksuite.com/wiki/DkXbwsF4Ki1gGwkK03ylyCdegbh?preview_comment_id=7535790029126369312
const check_after_sale_disabled = (detail, isAfterSale) => {
    return isAfterSale || detail?.related_order_id != null;
};
const allway_editable = (detail) => {
    return !detail || detail?.logisticsPackages?.[0]?.pack_status == "draft"
}

const check_pack_null = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return pack_status == null
}

const check_pack_pending_and_no_warehouse = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return detail?.logisticsPackages?.[0]?.has_warehouse == 0
        && pack_status == "pending"
}

const check_pack_pending_and_have_warehouse = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return detail?.logisticsPackages?.[0]?.has_warehouse == 1
        && pack_status == "pending"
}

const check_pack_packing_and_no_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 0 && detail?.logisticsPackages?.[0]?.has_logistic == 0)
        && pack_status == "packing"
}

const check_pack_packing_and_have_warehouse_and_no_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 1 && detail?.logisticsPackages?.[0]?.has_logistic == 0)
        && pack_status == "packing"
}

const check_pack_packing_and_have_warehouse_and_have_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 1 && detail?.logisticsPackages?.[0]?.has_logistic == 1)
        && pack_status == "packing"
}

const check_pack_packed_and_no_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 0 && detail?.logisticsPackages?.[0]?.has_logistic == 0)
        && pack_status == "packed"
}

const check_pack_packed_and_have_warehouse_and_have_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 1 && detail?.logisticsPackages?.[0]?.has_logistic == 1)
        && pack_status == "packed"
}

const check_pack_packed_and_have_warehouse_and_no_provider = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return (detail?.logisticsPackages?.[0]?.has_warehouse == 1 && detail?.logisticsPackages?.[0]?.has_logistic == 0)
        && pack_status == "packed"
}

// ----------- section info customer
const check_section_info_customer_editable = (detail, isView) => {
    return !isView && allway_editable(detail);
}

const check_section_info_recipent_address_editable = (detail, isView) => {
    if (isView) return false;
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}


// ----------- section product -----------------
const check_editable_sme_warehouse_step1 = (autoRouting, store) => {
    return autoRouting
}

const check_product_unit_editable = (detail) => {
    if (allway_editable(detail)) return true
    return false
}

const check_add_variant_editable = (detail) => {
    return check_product_unit_editable(detail)
}

const check_pack_null_and_no_warehouse = (detail) => {
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return detail?.logisticsPackages?.[0]?.has_warehouse == 0
        && pack_status == null
}

const check_add_gift_editable = (detail, isView) => {
    if (isView) return check_add_gift_editable_view(detail);
    if (check_pack_null_and_no_warehouse(detail)) return false;
    if (allway_editable(detail)) return true
    return check_pack_null_and_no_warehouse(detail)
        || check_pack_pending_and_no_warehouse(detail)
}

const check_add_gift_editable_view = (detail) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    const showAddGift = logisticsPackage?.show_add_gift
    return !check_old_order(detail) && !!showAddGift
}

const check_action_change_warehouse = (detail) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    const showSelectSmeWh = logisticsPackage?.show_select_sme_wh
    return !!showSelectSmeWh
}

const check_action_auto_routing = (detail) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    const showAutoRoutingSmeWh = logisticsPackage?.show_auto_routing_sme_wh
    return !!showAutoRoutingSmeWh
}

const check_action_cancel_outbound = (detail) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    const showCancelOutbound = logisticsPackage?.show_cancel_outbound
    return !!showCancelOutbound
}

const check_action_recreate_outbound = (detail) => {
    const logisticsPackage = detail?.logisticsPackages?.[0]
    const needCreateOutbound = logisticsPackage?.need_create_outbound
    return !!needCreateOutbound
}

const check_old_order = (detail) => {
    return detail?.is_old_order
}

const check_show_link = (detail) =>{
    return !check_old_order(detail) && detail?.orderItems?.some(item => item?.show_link);
}

const check_price_editable = (detail, isAfterSale, isView) => {
    if (isView) return false;
    if (check_after_sale_disabled(detail, isAfterSale)) return false;
    return check_product_unit_editable(detail);
};

const check_unit_editable = (detail, isView) => {
    if (isView) return false;
    return check_product_unit_editable(detail)
}

const check_quantity_editable = (detail, isView) => {
    if (isView) return false;
    return check_product_unit_editable(detail)
}

const check_discount_editable = (detail, isAfterSale, isView) => {
    if (isView) return false;
    if (check_after_sale_disabled(detail, isAfterSale)) return false;
    return check_product_unit_editable(detail);
}

const check_delete_editable = (detail) => {
    return check_product_unit_editable(detail)
}

const check_channel_editable = (detail, isAfterSale, isView) => {
    if (check_after_sale_disabled(detail, isAfterSale) || isView) return false;
    return allway_editable(detail);
};

const check_store_editable = (detail, isAfterSale, isView) => {
    if (check_after_sale_disabled(detail, isAfterSale) || isView) return false;
    return allway_editable(detail);
};

const check_auto_routing_editable = (detail, isView) => {
    if (isView) return false;
    return check_warehouse_editable(detail);
}

const check_warehouse_editable = (detail, isView) => {
    if (allway_editable(detail)) return true
    if (isView) return false;
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail);
}

const check_show_button_cancel_wms = (detail) => {
    if (check_pack_pending_and_have_warehouse(detail))
        return detail?.logisticsPackages?.[0]?.id
    return null
}

// ----------------- section info payment ------------------
const check_section_info_payment_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
}

const check_payment_method_editable = (detail) => {
    return check_section_info_payment_editable(detail)
}

const check_paid_at_editable = (detail) => {
    return check_section_info_payment_editable(detail)
}

const check_payment_transaction_code_editable = (detail) => {
    return check_section_info_payment_editable(detail)
}

// -------------------- section info order ---------------------
const check_staff_editable = (detail, isAfterSale) => {
    if (check_after_sale_disabled(detail, isAfterSale)) return false;
    if (allway_editable(detail)) return true;
    return (
        check_pack_null(detail) ||
        check_pack_pending_and_no_warehouse(detail) ||
        check_pack_packing_and_no_provider(detail) ||
        check_pack_packed_and_no_provider(detail) ||
        check_pack_pending_and_have_warehouse(detail) ||
        check_pack_packing_and_have_warehouse_and_have_provider(detail) ||
        check_pack_packed_and_have_warehouse_and_have_provider(detail) ||
        check_pack_packing_and_have_warehouse_and_no_provider(detail) ||
        check_pack_packed_and_have_warehouse_and_no_provider(detail)
    );
};


const check_marketing_staff_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_utm_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_ship_expired_at_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_order_at_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_related_order_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_ref_id_editable = (detail) => {
    if (!detail) return true
    return false
}

const check_gen_id_editable = (detail) => {
    if (!detail) return true
    return false
}

const check_is_kol_editable = (detail, isView) => {
    if (isView) return false
    if (!detail) return true
    const pack_status = detail?.logisticsPackages?.[0]?.pack_status
    return pack_status == null || pack_status == "draft" || pack_status == "pending"
}

// --------------- checkout unit ----------------
const check_message_to_seller_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_sme_note_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_tags_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_promotion_seller_editable = (detail, isView) => {
    if (isView) return false;
    if (allway_editable(detail)) return true;
    return false
}

const check_shipping_config_fee_editable = (detail, isView) => {
    if (isView) return false;
    if (allway_editable(detail)) return true;
    return false

}

const check_shipping_discount_seller_fee_editable = (detail, isView) => {
    if (isView) return false;
    if (allway_editable(detail)) return true;
    return false // vì quy định phải giữ nguyên phí vc phải trả, chênh lệch sẽ fill lại vào ô này nên hiện tại ô này không được sửa ngoài trạng thái draft, sau nếu cho enable cái này thì cần đánh giá impact hoặc phải sửa lại nghiệp vụ
}

// ---------- section transport ------------- 
const check_show_button_cancel_provider = (detail) => {
    if (check_pack_packing_and_have_warehouse_and_have_provider(detail)
        || check_pack_packed_and_have_warehouse_and_have_provider(detail))
        return detail?.logisticsPackages?.[0]?.id
    return null
}

const check_transport_editable = (detail) => {
    if (allway_editable(detail)) return true
    return check_pack_null(detail)
        || check_pack_pending_and_no_warehouse(detail)
        || check_pack_packing_and_no_provider(detail)
        || check_pack_packed_and_no_provider(detail)
        || check_pack_pending_and_have_warehouse(detail)
        || check_pack_packing_and_have_warehouse_and_no_provider(detail)
        || check_pack_packed_and_have_warehouse_and_no_provider(detail)
}

const check_show_button_draft = (detail) => {
    if (!detail) return false;
    return detail?.logisticsPackages?.[0]?.pack_status == 'draft'
}

const check_show_button_confirm = (detail) => {
    if (!detail) return true; // tạo đơn
    const pack_status = detail?.logisticsPackages[0]?.pack_status
    return pack_status == "draft" // sửa đơn nháp
}

const check_show_button_submit = (detail) => {
    if (allway_editable(detail)) return true;
    const pack_status = detail?.logisticsPackages[0]?.pack_status
    return pack_status != "pending" || pack_status != "packing" || pack_status != "packed" || pack_status != null
}


export { OrderV2ScriptProvider, useOrderScript };
