export const ORDER_RETURNED_SCRIPT = {
    // section info order returned
    order_id: "order_id",
    buyer_videos: "buyer_videos",
    images: "images",
    sme_note: "sme_note",
    message_to_seller: "message_to_seller",
    return_type: "return_type",
    sme_reason_type: "sme_reason_type",
    sme_reason_text: "sme_reason_text",
    customer_unit: "customer_unit",

    // info general
    reverse_request_time: "reverse_request_time",
    is_auto_gen_ref_id: "is_auto_gen_ref_id",
    ref_return_id: "ref_return_id",
    created_staff: "created_staff",
    utm: "utm",

    // section refund
    refund_total: "refund_total",
    loyalty_point: "loyalty_point",

    // section transport
    shipping_chosen_by: "shipping_chosen_by",
    shipping_discount_seller_fee: "shipping_discount_seller_fee",
    height: "height",
    length: "length",
    width: "width",
    weight: "weight",
    shipping_rule_check: "shipping_rule_check",
    p_delivery_method: "p_delivery_method",

    shipping_carrier: "shipping_carrier",
    service_logistic: "service_logistic",
    tracking_number: "tracking_number",
    shipping_original_fee: "shipping_original_fee",
    shipping_note: "shipping_note",
    shipping_sme_note: "shipping_sme_note",
    shipping_message_to_seller: "shipping_message_to_seller",
    shipping_fee_by: "shipping_fee_by",
    paid_shipping_fee: "paid_shipping_fee",
    s3_document: "s3_document",
    recalculate_fee: "reCaculateFee",
    shipping_fee_gap: "shipping_fee_gap",
    actual_initial_shipping_fee: "actual_initial_shipping_fee",
    // section product
    sme_warehouse_id: "sme_warehouse_id",
    connector_channel_code: "connector_channel_code",
    store_id: "store_id",
    source: "source",
    source_id: "source_id",
    source_type: "source_type",
}

export const have_transport = 'have_transport'
export class TemplateField {
    constructor(args) {
        this.required = !!args?.required ? args.required : false; // 
        this.disable = !!args?.disable ? args.disable : false;
        this.checkDisable = !!args?.checkDisable ? args.checkDisable : null
        this.label = args?.label || ''
        this.placeholder = args?.placeholder || ''
    }

    setName(name) {
        this.name = name
    }
}

export const key_raw = (is_gift, id, order_item_id) => {
    if (is_gift) return "gift_variant_" + id + "_" + order_item_id
    return "variant_" + id + "_" + order_item_id
}

export const key_quantity = (is_gift, id, order_item_id) => {
    return key_raw(is_gift, id, order_item_id) + "_quantity"
}

export const key_quantity_return = (is_gift, id, order_item_id) => {
    return key_raw(is_gift, id, order_item_id) + "_quantity_returned"
}

export const key_item_return_id = (is_gift, id, order_item_id) => {
    return key_raw(is_gift, id, order_item_id) + "_item_return_id"
}

export const key_price_return = (is_gift, id, order_item_id) => {
    return key_raw(is_gift, id, order_item_id) + "_price_returned"
}

export const key_discount_return = (is_gift, id, order_item_id) => {
    return key_raw(is_gift, id, order_item_id) + "_discount_returned"
}