import React, { createContext, useContext, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { PROMOTION_SCRIPT, TemplateField } from './promotion-script'
import dayjs from 'dayjs'

const PromotionScriptContext = createContext({ scripts: {} })
function usePromotionScript() {
    return useContext(PromotionScriptContext)
}

const PromotionScriptProvider = ({ children, detail }) => {
    const { formatMessage } = useIntl()
    const scripts = useMemo(() => ({
        [PROMOTION_SCRIPT.name]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Tên chương trình' }), placeholder: formatMessage({ defaultMessage: "Nhập tên chương trình" }), disable: check_disable_name(detail) }),
        [PROMOTION_SCRIPT.code]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Mã giảm giá' }), placeholder: formatMessage({ defaultMessage: "Nhập mã giảm giá" }), disable: check_disable_code(detail) }),
        [PROMOTION_SCRIPT.range_time]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Thời gian diễn ra' }), placeholder: formatMessage({ defaultMessage: "Chọn thời gian diễn ra" }), disable: check_disable_range_time(detail) }),
        // condition
        [PROMOTION_SCRIPT.cond_product_type_enable]: new TemplateField({ disable: check_cond_product_type_enable(detail), label: formatMessage({ defaultMessage: 'Sản phẩm chính' }) }),
        [PROMOTION_SCRIPT.cond_product_type]: new TemplateField({ disable: check_cond_product_type(detail) }),
        [PROMOTION_SCRIPT.cond_channel_enable]: new TemplateField({ disable: check_cond_channel_enable(detail), label: formatMessage({ defaultMessage: 'Sàn' }) }),
        [PROMOTION_SCRIPT.cond_channel]: new TemplateField({ disable: check_cond_channel(detail), placeholder: formatMessage({ defaultMessage: "Chọn sàn" }) }),
        [PROMOTION_SCRIPT.cond_store_enable]: new TemplateField({ disable: check_cond_store_enable(detail), label: formatMessage({ defaultMessage: 'Gian hàng' }) }),
        [PROMOTION_SCRIPT.cond_store]: new TemplateField({ disable: check_cond_store(detail), placeholder: formatMessage({ defaultMessage: "Chọn gian hàng" }) }),
        [PROMOTION_SCRIPT.cond_crm_customer_enable]: new TemplateField({ disable: check_cond_crm_customer_enable(detail), label: formatMessage({ defaultMessage: 'Khách hàng' }) }),
        [PROMOTION_SCRIPT.cond_crm_customer]: new TemplateField({ disable: check_cond_crm_customer(detail) }),
        [PROMOTION_SCRIPT.cond_min_order_amount_enable]: new TemplateField({ disable: check_cond_min_order_amount_enable(detail), label: formatMessage({ defaultMessage: 'Giá trị tối thiểu' }) }),
        [PROMOTION_SCRIPT.cond_min_order_amount]: new TemplateField({ disable: check_cond_min_order_amount(detail) }),
        [PROMOTION_SCRIPT.cond_min_product_quantity_enable]: new TemplateField({ disable: check_cond_min_product_quantity_enable(detail), label: formatMessage({ defaultMessage: 'Số lượng mua tối thiểu' }) }),
        [PROMOTION_SCRIPT.cond_min_product_quantity]: new TemplateField({ disable: check_cond_min_product_quantity(detail) }),
        // action
        [PROMOTION_SCRIPT.act_type_apply]: new TemplateField({ disable: check_act_type_apply(detail), label: formatMessage({ defaultMessage: 'Áp dụng' }) }),
        [PROMOTION_SCRIPT.act_discount_type]: new TemplateField({ disable: check_act_discount_type(detail), label: formatMessage({ defaultMessage: 'Loại giảm giá' }) }),
        [PROMOTION_SCRIPT.act_discount]: new TemplateField({ required: true, disable: check_act_discount(detail), label: formatMessage({ defaultMessage: 'Giảm giá' }) }),
        [PROMOTION_SCRIPT.act_max_discount_price]: new TemplateField({ required: true, disable: check_act_max_discount_price(detail), label: formatMessage({ defaultMessage: 'Mức giảm tối đa' }) }),
        [PROMOTION_SCRIPT.act_max_discount_price_value]: new TemplateField({ disable: check_act_max_discount_price(detail) }),
        [PROMOTION_SCRIPT.act_display_mode]: new TemplateField({ disable: check_act_display_mode(detail), label: formatMessage({ defaultMessage: 'Thiết lập hiển thị' }) }),
        isEdit: !!detail,
        isEditButDisable: check_edit_but_disable(detail)
    }), [detail])

    for (let k in PROMOTION_SCRIPT) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            console.error(k)
        }
    }

    return (
        <PromotionScriptContext.Provider value={{ scripts }}>
            {children}
        </PromotionScriptContext.Provider>
    )
}

// tất cả các hàm đều đi vào đây
const check_edit_but_disable = (detail) => {
    if (!detail) return false;
    if (detail?.isDetail) return true;
    const now = dayjs().unix();
    const _start = !detail?.start_date && !detail?.end_date ?
        dayjs(new Date(Date.now() - 1000 * 60)).unix() :
        detail?.start_date; // trường hợp không có start date và không có end date thì coi là đang diễn ra
    const isUpcoming = _start > now;
    return !isUpcoming
}

const check_disable_name = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_disable_code = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_disable_range_time = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

// condition
const check_cond_product_type_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_product_type = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_channel_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_channel = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_store_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_store = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_min_order_amount_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_min_order_amount = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_crm_customer_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_crm_customer = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_min_product_quantity_enable = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_cond_min_product_quantity = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

// action
const check_act_discount = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_act_discount_type = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_act_max_discount_price = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_act_type_apply = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_act_display_mode = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

export { usePromotionScript, PromotionScriptProvider }
