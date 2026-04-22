import React, { createContext, useContext, useMemo } from "react";
import { SCRIPT_GIFT_CAMPAIGN, TemplateField } from "./scripts";
import { useIntl } from "react-intl";
import dayjs from "dayjs";

const GiftCampaignScriptContext = createContext({ scripts: {} })

function useGiftCampaignScript() {
    return useContext(GiftCampaignScriptContext)
}

const GiftCampaignScriptProvider = ({ children, detail }) => {
    const { formatMessage } = useIntl()
    const scripts = useMemo(() => ({
        // Info
        [SCRIPT_GIFT_CAMPAIGN.name]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Tên chương trình' }), placeholder: formatMessage({ defaultMessage: "Nhập tên chương trình" }), disable: check_disable_name(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.timeHappening]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: 'Thời gian diễn ra' }), placeholder: formatMessage({ defaultMessage: "Chọn thời gian diễn ra" }), disable: check_disable_timeHappening(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.item_by_type]: new TemplateField({ label: formatMessage({ defaultMessage: 'Loại sản phẩm' }), disable: check_disable_item_by_type(detail) }),

        // Condition
        [SCRIPT_GIFT_CAMPAIGN.check_product]: new TemplateField({ label: formatMessage({ defaultMessage: 'Sản phẩm chính' }), disable: check_disable_check_product(detail) }),

        [SCRIPT_GIFT_CAMPAIGN.channel]: new TemplateField({ placeholder: formatMessage({ defaultMessage: "Chọn sàn" }), disable: check_disable_channel(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.store]: new TemplateField({ placeholder: formatMessage({ defaultMessage: "Chọn gian hàng" }), disable: check_disable_store(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.minPrice]: new TemplateField({ placeholder: formatMessage({ defaultMessage: "Nhập giá trị tối thiểu" }), disable: check_disable_minPrice(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.minProductQuantity]: new TemplateField({ placeholder: formatMessage({ defaultMessage: "Nhập số lượng sản phẩm tối thiểu" }), disable: check_disable_minProductQuantity(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_channel]: new TemplateField({ label: formatMessage({ defaultMessage: 'Sàn' }), disable: check_disable_check_channel(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_store]: new TemplateField({ label: formatMessage({ defaultMessage: 'Gian hàng' }), disable: check_disable_check_store(detail) }),
        
        [SCRIPT_GIFT_CAMPAIGN.check_minPrice]: new TemplateField({ label: formatMessage({ defaultMessage: 'Giá trị tối thiểu' }), disable: check_disable_check_minPrice(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity]: new TemplateField({ label: formatMessage({ defaultMessage: 'Số lượng mua tối thiểu' }), disable: check_disable_check_minProductQuantity(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.products]: new TemplateField({ label: formatMessage({ defaultMessage: 'Sản phẩm kho' }), disable: check_disable_products(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.scProducts]: new TemplateField({ label: formatMessage({ defaultMessage: 'Sản phẩm sàn' }), disable: check_disable_scProducts(detail) }),
        
        // Action
        [SCRIPT_GIFT_CAMPAIGN.radio_single_1]: new TemplateField({ placeholder: formatMessage({ defaultMessage: "Chọn tặng quà cố định" }), disable: check_disable_radio_single_1(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.maxOfGift]: new TemplateField({ label: formatMessage({ defaultMessage: 'Số lượng quà tối đa được nhận' }), placeholder: formatMessage({ defaultMessage: "Nhập số lượng" }), disable: check_disable_maxOfGift(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.gifts]: new TemplateField({ disable: check_disable_gifts(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_other]: new TemplateField({ disable: check_disable_check_other(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_1]: new TemplateField({ disable: check_disable_check_1(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.check_crm_customer]: new TemplateField({ label: formatMessage({ defaultMessage: 'Khách hàng' }), disable: check_disable_check_crm_customer(detail) }),
        [SCRIPT_GIFT_CAMPAIGN.crm_customer]: new TemplateField({ disable: check_disable_crm_customer(detail) }),

    }), [detail])

    for (let k in SCRIPT_GIFT_CAMPAIGN) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            console.error(k)
        }
    }

    const value = useMemo(() => {
        return {
            scripts
        }
    }, [scripts]);

    return (
        <GiftCampaignScriptContext.Provider value={value}>
            {children}
        </GiftCampaignScriptContext.Provider>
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

// Info
const check_disable_name = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

// Condition
const check_disable_check_product = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_channel = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_store = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_timeHappening = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_minPrice = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_minProductQuantity = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}


const check_disable_channel = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_store = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_timeHappening = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_minPrice = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_minProductQuantity = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_products = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_scProducts = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_disable_check_crm_customer = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_crm_customer = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}


// action
const check_disable_radio_single_1 = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_maxOfGift = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_gifts = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_check_other = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}

const check_disable_check_1 = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}
const check_disable_item_by_type = (detail) => {
    if (!detail) return false;
    return check_edit_but_disable(detail)
}


export { GiftCampaignScriptProvider, useGiftCampaignScript }