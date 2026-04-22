import React, { createContext, useContext, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { ORDER_RETURNED_SCRIPT, TemplateField } from './order-returned-script'
import { customer_recipient_address, customer_unit } from '../../order-v2/scripts'
import { BY_SHIPPING_CARRIER, LOGISTICS_STATUS, RETURN_STATUS } from './order-returned-helper'

const OrderReturnedScriptContext = createContext({ scripts: {} })
function useOrderReturnedScript() {
    return useContext(OrderReturnedScriptContext)
}

const OrderReturnedScriptProvider = ({ children, detail }) => {
    const { formatMessage } = useIntl()
    const scripts = useMemo(() => ({
        // section info order returned
        [ORDER_RETURNED_SCRIPT.order_id]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: 'Đơn hàng phát sinh' }), placeholder: formatMessage({ defaultMessage: "Nhập đơn hàng phát sinh" }), disable: !check_enable_order_id(detail) }),
        [ORDER_RETURNED_SCRIPT.buyer_videos]: new TemplateField({ label: formatMessage({ defaultMessage: 'Video' }), placeholder: formatMessage({ defaultMessage: "Tải lên video" }), disable: !check_enable_buyer_videos(detail) }),
        [ORDER_RETURNED_SCRIPT.images]: new TemplateField({ label: formatMessage({ defaultMessage: 'Hình ảnh' }), placeholder: formatMessage({ defaultMessage: "Tải lên hình ảnh" }), disable: !check_enable_images(detail) }),
        [ORDER_RETURNED_SCRIPT.sme_note]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nội bộ' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_enable_sme_note(detail) }),
        [ORDER_RETURNED_SCRIPT.message_to_seller]: new TemplateField({ label: formatMessage({ defaultMessage: 'Khách hàng' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_enable_message_to_seller(detail) }),
        [ORDER_RETURNED_SCRIPT.sme_reason_type]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: 'Lỗi do' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_enable_return_reason(detail) }),
        [ORDER_RETURNED_SCRIPT.sme_reason_text]: new TemplateField({ label: formatMessage({ defaultMessage: 'Chi tiết' }), placeholder: formatMessage({ defaultMessage: "Vui lòng nhập" }), disable: !check_enable_return_reason_text(detail) }),
        [ORDER_RETURNED_SCRIPT.return_type]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: 'Loại đơn hoàn' }), placeholder: formatMessage({ defaultMessage: "Chọn loại đơn hoàn" }), disable: !check_enable_return_type(detail) }),

        // section info customer
        [customer_unit]: new TemplateField({ disable: !check_section_info_customer_editable(detail) }), // phải dùng chung key này
        [customer_recipient_address]: new TemplateField({ disable: !check_section_info_recipent_address_editable(detail) }),// phải dùng chung key này

        // section info product
        [ORDER_RETURNED_SCRIPT.connector_channel_code]: new TemplateField({ label: formatMessage({ defaultMessage: 'Kênh bán' }), placeholder: formatMessage({ defaultMessage: "Chọn kênh bán" }), disable: !check_enable_connector_channel_code(detail) }),
        [ORDER_RETURNED_SCRIPT.sme_warehouse_id]: new TemplateField({ label: formatMessage({ defaultMessage: 'Kho trả hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn kho trả hàng" }), disable: !check_enable_sme_warehouse_id(detail) }),
        [ORDER_RETURNED_SCRIPT.store_id]: new TemplateField({ label: formatMessage({ defaultMessage: 'Gian hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn gian hàng" }), disable: !check_enable_store_id(detail) }),

        // section info general
        [ORDER_RETURNED_SCRIPT.reverse_request_time]: new TemplateField({ label: formatMessage({ defaultMessage: 'Ngày phát sinh' }), placeholder: formatMessage({ defaultMessage: "HH:mm dd/MM/yyyy" }), disable: !check_enable_reverse_request_time(detail) }),
        [ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id]: new TemplateField({ label: formatMessage({ defaultMessage: 'Mã đơn hoàn' }), placeholder: formatMessage({ defaultMessage: "Nhập mã đơn" }), disable: !check_enable_is_auto_gen_ref_id(detail) }),
        [ORDER_RETURNED_SCRIPT.ref_return_id]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Mã đơn hoàn' }), placeholder: formatMessage({ defaultMessage: "Nhập mã đơn" }), disable: !check_enable_ref_return_id(detail) }),
        [ORDER_RETURNED_SCRIPT.created_staff]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nhân viên tạo đơn hoàn' }), placeholder: formatMessage({ defaultMessage: "Chọn nhân viên tạo đơn hoàn" }), disable: !check_enable_created_staff(detail) }),
        [ORDER_RETURNED_SCRIPT.utm]: new TemplateField({ label: formatMessage({ defaultMessage: 'UTM' }), placeholder: formatMessage({ defaultMessage: "Nhập link" }), disable: !check_enable_utm(detail) }),

        // section refund
        [ORDER_RETURNED_SCRIPT.refund_total]: new TemplateField({ label: formatMessage({ defaultMessage: 'Số tiền hoàn' }), placeholder: formatMessage({ defaultMessage: "Nhập số tiền" }), disable: !check_enable_refund_total(detail) }),
        [ORDER_RETURNED_SCRIPT.loyalty_point]: new TemplateField({ label: formatMessage({ defaultMessage: 'Điểm tích luỹ cần hoàn' }), placeholder: formatMessage({ defaultMessage: "Nhập số điểm" }), disable: !check_enable_loyalty_point(detail) }),

        // section transport
        [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phương thức giao hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn phương thức giao hàng" }), disable: !check_enable_shipping_chosen_by(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phí vận chuyển người bán hỗ trợ' }), placeholder: formatMessage({ defaultMessage: "Nhập số tiền" }), disable: !check_enable_shipping_discount_seller_fee(detail) }),
        [ORDER_RETURNED_SCRIPT.height]: new TemplateField({ label: formatMessage({ defaultMessage: 'Chiều cao' }), placeholder: formatMessage({ defaultMessage: "Chiều cao" }), disable: !check_enable_height(detail) }),
        [ORDER_RETURNED_SCRIPT.length]: new TemplateField({ label: formatMessage({ defaultMessage: 'Chiều dài' }), placeholder: formatMessage({ defaultMessage: "Chiều dài" }), disable: !check_enable_length(detail) }),
        [ORDER_RETURNED_SCRIPT.width]: new TemplateField({ label: formatMessage({ defaultMessage: 'Chiều rộng' }), placeholder: formatMessage({ defaultMessage: "Chiều rộng" }), disable: !check_enable_width(detail) }),
        [ORDER_RETURNED_SCRIPT.weight]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Trọng lượng kiện hàng' }), placeholder: formatMessage({ defaultMessage: "Nhập trọng lượng kiện hàng" }), disable: !check_enable_weight(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_rule_check]: new TemplateField({ label: formatMessage({ defaultMessage: 'Quy định kiểm hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_enable_shipping_rule_check(detail) }),
        [ORDER_RETURNED_SCRIPT.p_delivery_method]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Phương thức lấy hàng' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_enable_p_delivery_method(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_carrier]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Đơn vị vận chuyển' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: !check_enable_shipping_carrier(detail) }),
        [ORDER_RETURNED_SCRIPT.tracking_number]: new TemplateField({ label: formatMessage({ defaultMessage: 'Mã vận đơn' }), placeholder: formatMessage({ defaultMessage: "Nhập mã" }), disable: !check_enable_tracking_number(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_original_fee]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Phí vận chuyển thực tế' }), placeholder: formatMessage({ defaultMessage: "Nhập số tiền" }), disable: !check_enable_shipping_original_fee(detail) }),
        [ORDER_RETURNED_SCRIPT.paid_shipping_fee]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phí vận chuyển người mua phải trả' }), placeholder: formatMessage({ defaultMessage: "Nhập số tiền" }), disable: !check_enable_paid_shipping_fee(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_note]: new TemplateField({ label: formatMessage({ defaultMessage: 'Ghi chú vận chuyển' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_enable_shipping_note(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_sme_note]: new TemplateField({ label: formatMessage({ defaultMessage: 'Nội bộ' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_enable_shipping_note(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_message_to_seller]: new TemplateField({ label: formatMessage({ defaultMessage: 'Khách hàng' }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }), disable: !check_enable_shipping_note(detail) }),
        [ORDER_RETURNED_SCRIPT.shipping_fee_by]: new TemplateField({ label: formatMessage({ defaultMessage: 'Người trả phí' }), placeholder: formatMessage({ defaultMessage: "Chọn" }), disable: true }),
        [ORDER_RETURNED_SCRIPT.s3_document]: new TemplateField({ label: formatMessage({ defaultMessage: 'Phiếu vận đơn' }), placeholder: formatMessage({ defaultMessage: "Thêm phiếu vận đơn" }), disable: !check_enable_s3_document(detail) }),
        isEdit: !!detail,
        check_disable_btn_save: !check_enable_btn_save(detail),
        check_disable_btn_save_and_approve: !check_enable_btn_save_and_approve(detail),
        check_disable_btn_save_and_confirm: !check_enable_btn_save_and_confirm(detail),
        check_disable_change_product_quantity_return: !check_enable_change_product_quantity_return(detail),
        disable_transport: !check_enable_transport(detail),
        check_enable_cancel_transport: check_enable_cancel_transport(detail),
        check_calculate_fee_gap: check_calculate_fee_gap(detail)
    }), [detail])

    for (let k in ORDER_RETURNED_SCRIPT) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            // console.error(k)
        }
    }

    return (
        <OrderReturnedScriptContext.Provider value={{ scripts }}>
            {children}
        </OrderReturnedScriptContext.Provider>
    )
}

// Individual field disable checks
// -----------------------------
// section info order returned
const check_enable_order_id = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}
const check_enable_buyer_videos = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_images = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_sme_note = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_message_to_seller = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_return_reason = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_return_reason_text = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_return_type = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}

// section info product
const check_enable_sme_warehouse_id = (detail) => {
    return false;
    // if (!detail) return true
    // return detail?.status == RETURN_STATUS.REQUESTED ||
    //     detail?.status == RETURN_STATUS.JUDGING ||
    //     detail?.status == RETURN_STATUS.ACCEPTED
}
const check_enable_connector_channel_code = (detail) => {
    if (!detail) return true
    return false;
}
const check_enable_store_id = (detail) => {
    if (!detail) return true
    return false;
}

// section info general
const check_enable_reverse_request_time = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED
}
const check_enable_created_staff = (detail) => {
    return false;
}
const check_enable_is_auto_gen_ref_id = (detail) => {
    return !detail;
}
const check_enable_ref_return_id = (detail) => {
    return !detail;
}
const check_enable_utm = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED
}

const check_enable_change_product_quantity_return = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}

// section refund
const check_enable_refund_total = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}
const check_enable_loyalty_point = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}

// section transport
const check_enable_transport = (detail) => {
    if (!detail) return true
    if(detail?.shipping_chosen_by == BY_SHIPPING_CARRIER) {
        return detail?.status == RETURN_STATUS.ACCEPTED && detail?.logisticProvider?.has_logistic === 0 ||  detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING || detail?.status == RETURN_STATUS.PROCESSING && detail?.logisticProvider?.has_logistic === 0
    }
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}

// Helper function để check status cho transport fields
const check_transport_field_editable = (detail) => {
    if (!detail) return true
    
    const status = detail?.status
    const isRequestedOrJudging = status === RETURN_STATUS.REQUESTED || status === RETURN_STATUS.JUDGING
    
    if (detail?.shipping_chosen_by === BY_SHIPPING_CARRIER) {
        return isRequestedOrJudging || (status === RETURN_STATUS.ACCEPTED && detail?.logisticProvider?.has_logistic === 0) 
        || (status === RETURN_STATUS.PROCESSING && detail?.logisticProvider?.has_logistic === 0)
    }
    
    return isRequestedOrJudging || status === RETURN_STATUS.ACCEPTED
}

// Helper function cho các field đơn giản (chỉ check 3 status: REQUESTED, JUDGING, ACCEPTED)
const check_simple_field_editable = (detail) => {
    if (!detail) return true
    const status = detail?.status
    return status === RETURN_STATUS.REQUESTED || status === RETURN_STATUS.JUDGING || status === RETURN_STATUS.ACCEPTED
}

// Helper function cho các field chỉ check 2 status: REQUESTED, JUDGING
const check_requested_judging_only = (detail) => {
    if (!detail) return true
    const status = detail?.status
    return status === RETURN_STATUS.REQUESTED || status === RETURN_STATUS.JUDGING
}

// Các field có logic phức tạp hơn (check shipping_chosen_by)
const check_enable_height = (detail) => check_transport_field_editable(detail)
const check_enable_length = (detail) => check_transport_field_editable(detail)
const check_enable_p_delivery_method = (detail) => check_transport_field_editable(detail)
const check_enable_shipping_rule_check = (detail) => check_transport_field_editable(detail)
const check_enable_weight = (detail) => check_transport_field_editable(detail)
const check_enable_width = (detail) => check_transport_field_editable(detail)


// Các field đơn giản (check 3 status)
const check_enable_paid_shipping_fee = (detail) => check_simple_field_editable(detail)
const check_enable_s3_document = (detail) => check_simple_field_editable(detail)
const check_enable_shipping_carrier = (detail) => check_simple_field_editable(detail)
const check_enable_shipping_note = (detail) => check_simple_field_editable(detail)
const check_enable_shipping_original_fee = (detail) => check_simple_field_editable(detail)
const check_enable_tracking_number = (detail) => check_simple_field_editable(detail)

// Các field chỉ check 2 status
const check_enable_shipping_chosen_by = (detail) => check_requested_judging_only(detail)
const check_enable_shipping_discount_seller_fee = (detail) => check_requested_judging_only(detail)

const check_enable_cancel_transport = (detail) => {
    if (!detail) return false;
    const hasLogistic = detail?.logisticProvider?.has_logistic === 1;
    const { status } = detail;
    const logistics_status = detail?.logisticProvider?.logistics_status;
    return hasLogistic && (
        (status === RETURN_STATUS.ACCEPTED && logistics_status === LOGISTICS_STATUS.LOGISTICS_CREATED) ||
        (status === RETURN_STATUS.PROCESSING && 
            (logistics_status === LOGISTICS_STATUS.LOGISTICS_PENDING || logistics_status === LOGISTICS_STATUS.LOGISTICS_CREATED))
    );
}

const check_calculate_fee_gap = (detail) => {
    if (!detail) return false;
    const { status } = detail;
    return status !== RETURN_STATUS.REQUESTED && status !== RETURN_STATUS.JUDGING;
}
// ----------- section info customer
const check_section_info_customer_editable = (detail) => {
    if (!detail) return true
    if (detail?.shipping_chosen_by == BY_SHIPPING_CARRIER) {
        return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING || 
        detail?.status == RETURN_STATUS.ACCEPTED && detail?.logisticProvider?.has_logistic === 0
    }
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}

const check_section_info_recipent_address_editable = (detail) => {
    if (!detail) return true
    if(detail?.shipping_chosen_by == BY_SHIPPING_CARRIER) {
        return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED && detail?.logisticProvider?.has_logistic === 0
    }
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED
}

// button
const check_enable_btn_save = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING ||
        detail?.status == RETURN_STATUS.ACCEPTED ||
        detail?.status == RETURN_STATUS.PROCESSING
}

const check_enable_btn_save_and_approve = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED ||
        detail?.status == RETURN_STATUS.JUDGING
}

const check_enable_btn_save_and_confirm = (detail) => {
    if (!detail) return true
    return detail?.status == RETURN_STATUS.REQUESTED
}

export { OrderReturnedScriptProvider, useOrderReturnedScript }