
export const STORE_OFFLINE = 'offline'
export const STORE_ONLINE = 'online'

export const customer_recipient_address = "customerRecipientAddress"
export const customer_unit = 'customer_unit'
export const loyalty_redeem = 'loyalty_redeem'
export const loyalty_earn = 'loyalty_earn'
export const key_voucher_order = "key_voucher_order"
export const key_voucher_product = "key_voucher_product"

export const ORDER_V2_KEYS = {
    // section info order
    staff: "staff", // nhân viên bán hàng
    marketing_staff: "marketing_staff", // nhân viên marketing
    ship_expired_at: "ship_expired_at", // ngày dự kiến bàn giao đvvc
    order_at: "order_at", // ngày phát sinh đơn
    utm: "utm", // utm
    related_order: "related_order", // mã đơn liên quan
    gen_id: "gen_id", // radio mã đơn hàng
    ref_id: "ref_id", // mã đơn hàng
    is_auto_routing: "is_auto_routing",
    is_kol: "is_kol", // đơn sản phẩm gửi KOC, KOL
    source: "source", // nguồn đơn hàng

    // section payment
    payment_method_step2: "payment_method_step2", // phương thức thanh toán
    paid_at_step2: "paid_at_step2", // thời gian thanh toán
    payment_transaction_code_step2: "payment_transaction_code_step2", // mã giao dịch
    payment_transaction: "payment_transaction", // giao dịch thanh toán
    payment_account_modal: "payment_account_modal", // tài khoản thanh toán
    payment_amount_modal: "payment_amount_modal", // số tiền thanh toán
    payment_transaction_code_modal: "payment_transaction_code_modal", // mã giao dịch
    payment_date_modal: "payment_date_modal", // ngày thanh toán
    payment_expired_date_modal: "payment_expired_date_modal", // ngày hết hạn
    payment_method_modal: "payment_method_modal", // phương thức thanh toá
    is_paid: "is_paid", // đã thanh toán

    // section product
    channel: "channel", // sàn
    store: "store", // gian hàng
    sme_warehouse_step1: "sme_warehouse_step1",// kho vật lý
    sme_note: "sme_note", // ghi chú nội bộ
    message_to_seller: "message_to_seller", // ghi chú khách hàng
    tags: "tags",
    attachments: "attachments",
    order_package: "order_package",
    //checkout
    promotion_seller_amount: "promotion_seller_amount", // mã giảm giá đ
    promotion_seller_amount_percent: "promotion_seller_amount_percent", // mã giảm giá %
    shipping_discount_seller_fee: "shipping_discount_seller_fee", // Phí vận chuyển NBH hỗ trợ đ
    shipping_discount_seller_fee_percent: 'shipping_discount_seller_fee_percent',// Phí vận chuyển NBH hỗ trợ %
    logistic_shipping_fee: "logistic_shipping_fee", // phí vận chuyển thực tế,
    shipping_config_fee: "shipping_config_fee", // phí vận chuyển báo khách
    has_shipping_config_fee: "has_shipping_config_fee", // có phí vận chuyển báo khách hay không
    shipping_fee_gap: "shipping_fee_gap", // phí chênh lệch
    paid_price: "paid_price", // tổng tiền phải trả
    seller_coin_cash_back: "seller_coin_cash_back", // tiền khuyến mãi xu trên sàn
    shipping_original_fee: "shipping_original_fee", // phí vận chuyển gốc
    platform_discount: "platform_discount", // giảm giá bởi sàn
    promotion_platform_amount: "promotion_platform_amount", // giảm giá bởi sàn

    // section transport
    p_delivery_method: "p_delivery_method", //Phương thức lấy hàng
    package_weight_step2: "package_weight_step2", // trọng lượng kiện hàng
    shipping_type: "shipping_type", // phương thức giao hàng
    package_length_step2: "package_length_step2", // chiều dài
    package_width_step2: "package_width_step2", // chiều rộng
    package_height_step2: "package_height_step2", // chiều cao
    shipping_rule_check: "shipping_rule_check", // 
    shipping_carrier: "shipping_carrier", // đơn vị vận chuyển (tự giao)
    self_shipping_fee: "self_shipping_fee", // phí vận chuyển (tự giao)
    tracking_number: "tracking_number",
    s3_document: "s3_document",
    logistics_status: "logistics_status", // trạng thái vận chuyển
    cod : "cod", // tiền COD,
    logisticProviderLogs: "logisticProviderLogs", // log vận chuyển
}

export const key_raw = (is_gift, id) => {
    if (is_gift) return "gift_variant_" + id
    return "variant_" + id
}
export const key_quantity = (is_gift, id, orderItemId) => {
    const [keyRaw, keyTarget] = [key_raw(is_gift, id), "quantity"];
    const transformedKey = [keyRaw, keyTarget, orderItemId].filter(Boolean).join("_");

    return transformedKey;
}

export const key_unit = (is_gift, id, orderItemId) => {
    const [keyRaw, keyTarget] = [key_raw(is_gift, id), "unit"];
    const transformedKey = [keyRaw, keyTarget, orderItemId].filter(Boolean).join("_");

    return transformedKey;
}

export const key_price = (is_gift, id, orderItemId) => {
    const [keyRaw, keyTarget] = [key_raw(is_gift, id), "price"];
    const transformedKey = [keyRaw, keyTarget, orderItemId].filter(Boolean).join("_");

    return transformedKey;
}

export const key_discount = (is_gift, id, orderItemId) => {
    const [keyRaw, keyTarget] = [key_raw(is_gift, id), "discount"];
    const transformedKey = [keyRaw, keyTarget, orderItemId].filter(Boolean).join("_");

    return transformedKey;
}

export const key_id = (is_gift, id, orderItemId) => {
    const [keyRaw, keyTarget] = [key_raw(is_gift, id), "id"];
    const transformedKey = [keyRaw, keyTarget, orderItemId].filter(Boolean).join("_");

    return transformedKey;
}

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

export class TemplateUnifiedCustomer {
    constructor(args) {
        this.address = args?.address;
        this.birthday = args?.birthday;
        this.connector_channel_code = args?.connector_channel_code;
        this.crmCustomerRecipientAddress = args?.crmCustomerRecipientAddress;
        this.crmStore = args?.crmStore;
        this.customer_code = args?.customer_code;
        this.district_code = args?.district_code;
        this.email = args?.email;
        this.id = args?.id;
        this.is_new = args?.is_new;
        this.name = args?.name;
        this.phone = args?.phone;
        this.province_code = args?.province_code;
        this.ref_customer_id = args?.ref_customer_id || null;
        this.sex = args?.sex;
        this.ward_code = args?.ward_code;
    }

    setCrmCustomerRecipientAddress(crmCustomerRecipientAddress) {
        this.crmCustomerRecipientAddress = crmCustomerRecipientAddress;
    }
}

export class TemplateCustomerRecipientAddress {
    constructor(args) {
        this.address = args?.address;
        this.created_at = args?.created_at; // "2025-09-08 09:45:16"
        this.crm_customer_id = args?.crm_customer_id;
        this.district_code = args?.district_code;
        this.district_name = args?.district_name;
        this.id = args?.id
        this.is_new = args?.is_new;
        this.name = args?.name;
        this.phone = args?.phone;
        this.province_code = args?.province_code;
        this.province_name = args?.province_name;
        this.sc_recipient_address_id = args?.sc_recipient_address_id;
        this.ward_code = args?.ward_code;
        this.wards_name = args?.wards_name;
    }
}