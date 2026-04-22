export const PROMOTION_SCRIPT = {
    name: "name", // tên chương trình
    code: "code", // mã giảm giá
    range_time: "range_time", // thời gian diễn ra

    // condition
    cond_product_type_enable: "cond_product_type_enable", // checkbox sản phẩm chính
    cond_product_type: "cond_product_type", // sản phẩm chính
    cond_channel: "cond_channel", //sàn
    cond_channel_enable: "cond_channel_enable", // checkbox sàn
    cond_store_enable: "cond_store_enable", // checkbox gian
    cond_store: "cond_store", // gian
    cond_crm_customer_enable: "cond_crm_customer_enable", // checkbox khách hàng
    cond_crm_customer: "cond_crm_customer", // khách hàng
    cond_min_order_amount_enable: "cond_min_order_amount_enable", //checkbox giá trị tối thiểu
    cond_min_order_amount: "cond_min_order_amount", // giá trị tối thiểu
    cond_min_product_quantity_enable: "cond_min_product_quantity_enable", // checkbox số lượng mua tối thiểu
    cond_min_product_quantity: "cond_min_product_quantity", // số lượng mua tối thiểu

    //action
    act_type_apply: "act_type_apply", // áp dụng
    act_discount_type: "act_discount_type", // loại giảm giá
    act_discount: "act_discount", // giảm giá (theo áp dụng Giảm giá đơn hàng ~ TYPE_ORDER)
    act_max_discount_price: "act_max_discount_price", // mức giảm giá tối đa (theo áp dụng Giảm giá đơn hàng ~ TYPE_ORDER)
    act_max_discount_price_value: "act_max_discount_price_value", // giá trị giảm giá tối đa (theo áp dụng Giảm giá đơn hàng ~ TYPE_ORDER)
    act_display_mode: "act_display_mode", // Thiết lập hiển thị
}

export const action_items = "action_items";
export const condition_sme_items = "condition_sme_items";
export const condition_sc_items = "condition_sc_items";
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
export const prefix_action_item_key = "action_item_key"
export const added_amount = "added_amount"
export const added_percent = "added_percent"
export const min_buy = "min_buy";

export const get_action_item_key_discount = (variant) => {
    return prefix_action_item_key + "_discount_" + variant?.id
}

export const get_condition_item_key = (variantId) => {
    return "condition_variant_" + variantId
}

export const customer_tag = "_label"
export const type_crm = "type_crm"
export const key_touched_range_time = "key_touched_range_time"