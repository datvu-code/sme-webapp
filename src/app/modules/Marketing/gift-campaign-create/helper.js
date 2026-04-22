/* eslint-disable no-unused-expressions */
import _ from "lodash";
import dayjs from "dayjs";
import { MESSAGE_OUT_OF_STOCK, PREHANDLE_STATUS, GIFT_APPLY_MODE_OPTIONS, TYPE_SC, TYPE_SME, PRIORITY_OPTIONS, PARALLEL_OPTIONS } from "./constant";
import { fixed, multiple2, SCRIPT_GIFT_CAMPAIGN } from "./scripts";

const countStockAvailable = (inventories = []) => {
    let total = 0;
    inventories?.forEach(i => {
        total += i?.stock_available
    })
    return total
}

// const countStockAvailable = (inventories = []) => {
//     return inventories?.reduce((acc, curr) => acc + curr?.stock_available, 0) ?? 0;
// }

const collectGiftVariants = (giftProducts = []) => {
    return giftProducts?.flatMap(product => {
        if (product?.productVariants) {
            return product.productVariants || [];
        }
        return product?.sme_catalog_product_variants || [];
    }) || [];
};

const isVariantOutOfStock = (variant) => {
    if (variant == null) return false;
    const sellableStock = variant?.sellable_stock;
    if (sellableStock !== undefined && sellableStock !== null) {
        const available = Number(sellableStock) || 0;
        return variant?.minBuy > available;
    }
    return variant?.minBuy > countStockAvailable(variant?.inventories);
};

const prepareForCreate = async (validateForm, values, setErrors, touched = {}, setTouched = () => { }, handleSubmit) => {
    const errors = await validateForm(values);
    const _errors = {};
    const res = []

    const timeHappening = values?.[SCRIPT_GIFT_CAMPAIGN.timeHappening] || [];
    if (timeHappening.length == 2) {
        const start = timeHappening[0];
        const end = timeHappening[1];
        if (new Date(start).getTime() > new Date(end).getTime())
            _errors['timeHappening'] = "Thời gian kết thúc phải lớn hơn thời gian bắt đầu"
        if (new Date(start).getTime() < Date.now())
            _errors['timeHappening'] = "Thời gian bắt đầu phải lớn hơn thời gian hiện tại"
    }
    const isFixed = values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[0].value;
    // check_product không còn liên quan đến item_by_type, cần kiểm tra cả hai loại sản phẩm
    const variants_sme = values[SCRIPT_GIFT_CAMPAIGN.products]?.map(p => p?.sme_catalog_product_variants)?.flat() ?? [];
    const variants_sc = values[SCRIPT_GIFT_CAMPAIGN.scProducts]?.map(p => p?.productVariants)?.flat() ?? [];
    const variants = [...variants_sme, ...variants_sc];

    if (!!values[SCRIPT_GIFT_CAMPAIGN.check_product] && variants?.length == 0) {
        res.push(PREHANDLE_STATUS.MISS_PRODUCT)
        _errors[SCRIPT_GIFT_CAMPAIGN.products] = 'Vui lòng chọn sản phẩm chính'
    }
    if (!!values[SCRIPT_GIFT_CAMPAIGN.check_crm_customer] && !values[SCRIPT_GIFT_CAMPAIGN.crm_customer]?.length) {
        res.push(PREHANDLE_STATUS.MISS_CRM)
    }
    // eslint-disable-next-line no-unused-expressions
    // Xử lý variants SME (có inventories)
    variants_sme?.forEach(v => {
        if (v?.minBuy > countStockAvailable(v?.inventories)) _errors['product-' + v?.id] = MESSAGE_OUT_OF_STOCK
    })
    // Xử lý variants SC (có sellable_stock)
    variants_sc?.forEach(v => {
        if (v?.minBuy > v?.sellable_stock) _errors['product-' + v?.id] = MESSAGE_OUT_OF_STOCK
    })

    if (isFixed) {
        const gifts = collectGiftVariants(values[SCRIPT_GIFT_CAMPAIGN.gifts][fixed]);
        gifts?.forEach(v => {
            if (isVariantOutOfStock(v)) _errors['fixed-' + v?.id] = MESSAGE_OUT_OF_STOCK
        })
    } else {
        const act_same_reward = values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1);
        // trường hợp không chọn hàng hoá thì vẫn gửi quà tặng lên
        if (variants?.length) {
            variants?.forEach(v => {
                const gifts = collectGiftVariants(act_same_reward ? values[SCRIPT_GIFT_CAMPAIGN.gifts][multiple2] : values[SCRIPT_GIFT_CAMPAIGN.gifts][v?.id] ?? []);
                gifts?.forEach(g => {
                    if (isVariantOutOfStock(g)) _errors['multiple2-' + (act_same_reward ? "" : (v?.id + "-")) + g?.id] = MESSAGE_OUT_OF_STOCK
                })
            })
        }
        else {
            const gifts = collectGiftVariants(values[SCRIPT_GIFT_CAMPAIGN.gifts]['multiple1'] ?? []);
            gifts?.forEach(g => {
                if (isVariantOutOfStock(g)) _errors['multiple1-' + g?.id] = MESSAGE_OUT_OF_STOCK
            })
        }
    }

    const mergedErrors = { ...errors, ..._errors };
    if (Object.values(mergedErrors).length > 0) {
        const nextTouched = { ...touched };
        Object.keys(mergedErrors).forEach(key => {
            nextTouched[key] = true;
        });

        setTouched(nextTouched, false);
        console.log(mergedErrors);
        handleSubmit && handleSubmit();
        setErrors(mergedErrors); // set lại như này để hiện cảnh báo ở những field mình tự custome error
        res.push(PREHANDLE_STATUS.MISS_FIELD)
    }

    return res;
}

const get_sc_variant_asset = (product, variant) => {
    let _asset = null
    try {
        let _sc_product_attributes_value = JSON.parse(variant?.sc_product_attributes_value)
        let _variantAttributeValue = product?.variantAttributeValues?.find(_value => {
            return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index)
        })
        if (!!_variantAttributeValue) {
            _asset = _variantAttributeValue.scVariantValueAssets[0]
        }
    } catch (error) {

    }
    try {
        if (!_asset) {
            let _variantAttributeValue = _.sortBy(product?.productAssets || [], 'position')
            if (!!_variantAttributeValue) {
                _asset = _variantAttributeValue[0]
            }
        }
    } catch (error) {

    }
    return _asset;
}

export const get_create_gift_campaign_info = (values) => {
    const timeHappening = values[SCRIPT_GIFT_CAMPAIGN.timeHappening] || [];
    const start = timeHappening[0];
    const end = timeHappening[1];

    const channelAll = values[SCRIPT_GIFT_CAMPAIGN.channel]?.find(c => c?.value == "all");
    const channel = channelAll ? channelAll?.secondaryValue : (values[SCRIPT_GIFT_CAMPAIGN.channel] ?? [])?.map(c => c?.value);

    const storeAll = values[SCRIPT_GIFT_CAMPAIGN.store]?.find(c => c?.value == "all");
    const store = storeAll ? storeAll?.secondaryValue : (values[SCRIPT_GIFT_CAMPAIGN.store] ?? [])?.map(c => c?.value);

    // ------ CRM CUSTOMER CONDITIONS ------
    let cond_crm_ids = null;
    let cond_crm = null;
    const crmData = values[SCRIPT_GIFT_CAMPAIGN.crm_customer] || [];

    if (crmData.length > 0) {
        // CASE 1: unified customers
        const isUnified = crmData[0]?.__typename === "CrmCustomerUnified";

        if (isUnified) {
            cond_crm_ids = crmData.map(c => c.id);
        } else {
            // CASE 2: CRM filters (tags, typeCustomer, ...)
            cond_crm = crmData.map((item) => {
                const rawValue = item.value || "";
                const arr = rawValue
                    .split(",")
                    .map(v => String(v.trim()))
                    .filter(v => v);

                let key = item.id;
                if (item.id === "typeCustomer") key = "unified_version";

                return {
                    key,
                    values: arr
                };
            });
        }
    }

    const res = {
        id: values?.promotion_id,
        name: values[SCRIPT_GIFT_CAMPAIGN.name],
        ...(timeHappening.length == 2 ? { start_date: dayjs(start).unix(), end_date: dayjs(end).unix() } : {}),

        // ***** CONDITION *****
        cond_product_type: values[SCRIPT_GIFT_CAMPAIGN.item_by_type],
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_channel] ? { cond_connector_channel_codes: channel } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_store] ? { cond_store_ids: store } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_minPrice] ? { cond_min_order_amount: values[SCRIPT_GIFT_CAMPAIGN.minPrice] } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity] ? { cond_min_product_quantity: values[SCRIPT_GIFT_CAMPAIGN.minProductQuantity] } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_crm_customer] && cond_crm_ids ? { cond_crm_ids } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.check_crm_customer] && cond_crm ? { cond_crm } : {}),

        // ***** ACTION *****
        ...(values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[0].value ? { max_of_gifts: values[SCRIPT_GIFT_CAMPAIGN.maxOfGift] ?? 0 } : {}),
        act_fixed_gift: values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[0].value ? GIFT_APPLY_MODE_OPTIONS[0].value : GIFT_APPLY_MODE_OPTIONS[1].value, // Cố định: 1 - Sản phẩm: 2
        ...(values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[1].value ? { act_same_reward: values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1) ? 1 : 0 } : {}),
        ...(values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[1].value ? { act_is_multiple: values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(2) ? 1 : 0 } : {}),
        apply_mode: values[SCRIPT_GIFT_CAMPAIGN.check_other]?.includes(1) ? PARALLEL_OPTIONS : PRIORITY_OPTIONS,
        type: "gift"
    }
    // console.log("get_create_gift_campaign_info", res);
    return res
}

export const get_create_gift_campaign_conditions_items = (values) => {
    let res = []
    if (!values[SCRIPT_GIFT_CAMPAIGN.check_product]) return res

    if (values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SME) { // Điều kiện là sản phẩm kho
        const _products = values[SCRIPT_GIFT_CAMPAIGN.products] || []// values['products']: Sản phẩm kho trong bảng sản phẩm của điều kiện
        res = _products.flatMap(p => {
            const variants = p?.sme_catalog_product_variants || []
            return variants.map(variant => {
                const conditionItem = {
                    id: variant?._id,
                    min_required_quantity: variant?.minBuy,
                    promotion_id: values?.promotion_id,
                    sc_product_id: null,
                    sc_variant_id: null,
                    sme_product_id: variant?.product_id,
                    sme_product_variant_id: variant?.id,
                }

                // Thêm promotion_action_items nếu radio_single_1 == GIFT_APPLY_MODE_OPTIONS[1].value
                if (values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[1].value) {
                    const sameGift = values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1);
                    let promotion_action_items = [];

                    if (sameGift) {
                        // Fill values['gifts']['multiple2'] vào từng phần tử
                        const _gift = values[SCRIPT_GIFT_CAMPAIGN.gifts][multiple2] || [];
                        promotion_action_items = _gift.flatMap(g => {
                            const vars = g?.sme_catalog_product_variants || [];
                            return vars.map(variant => ({
                                promotion_id: values?.promotion_id,
                                quantity: variant?.minBuy,
                                id: variant?._id,
                                sme_product_id: variant?.product_id,
                                sme_product_variant_id: variant?.id,
                            }));
                        });
                    } else {
                        // Kiểm tra values['gifts'][key] nếu key trùng với sme_product_variant_id
                        const variantId = variant?.id;
                        const _gift = values[SCRIPT_GIFT_CAMPAIGN.gifts][variantId] || [];
                        promotion_action_items = _gift.flatMap(g => {
                            const vars = g?.sme_catalog_product_variants || [];
                            return vars.map(variant => ({
                                promotion_id: values?.promotion_id,
                                quantity: variant?.minBuy,
                                id: variant?._id,
                                sme_product_id: variant?.product_id,
                                sme_product_variant_id: variant?.id,
                            }));
                        });
                    }

                    conditionItem.promotion_action_items = promotion_action_items;
                }

                return conditionItem;
            })
        })
    }
    else if (values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SC) { // Điều kiện là sản phẩm sàn
        const _products = values[SCRIPT_GIFT_CAMPAIGN.scProducts] || [] // values['scProducts']: Sản phẩm sàn trong bảng sản phẩm của điều kiện
        res = _products.flatMap(p => {
            const variants = p?.productVariants || []
            return variants.map(variant => {
                const conditionItem = {
                    id: variant?._id,
                    min_required_quantity: variant?.minBuy,
                    promotion_id: values?.promotion_id,
                    sc_product_id: variant?.sc_product_id,
                    sc_variant_id: variant?.id,
                    ref_product_id: variant?.ref_product_id,
                    ref_variant_id: variant?.ref_id,
                    sme_product_id: null,
                    sme_product_variant_id: null
                }

                // Thêm promotion_action_items nếu radio_single_1 == GIFT_APPLY_MODE_OPTIONS[1].value
                if (values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[1].value) {
                    const sameGift = values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1);
                    let promotion_action_items = [];

                    if (sameGift) {
                        // Fill values['gifts']['multiple2'] vào từng phần tử
                        const _gift = values[SCRIPT_GIFT_CAMPAIGN.gifts][multiple2] || [];
                        promotion_action_items = _gift.flatMap(g => {
                            const vars = g?.productVariants || [];
                            return vars.map(variant => ({
                                promotion_id: values?.promotion_id,
                                quantity: variant?.minBuy,
                                id: variant?._id,
                                sc_product_id: variant?.sc_product_id,
                                sc_variant_id: variant?.id,
                                ref_product_id: variant?.ref_product_id,
                                ref_variant_id: variant?.ref_id,
                            }));
                        });
                    } else {
                        // Kiểm tra values['gifts'][key] nếu key trùng với sc_variant_id
                        const variantId = variant?.id;
                        const _gift = values[SCRIPT_GIFT_CAMPAIGN.gifts][variantId] || [];
                        promotion_action_items = _gift.flatMap(g => {
                            const vars = g?.productVariants || [];
                            return vars.map(variant => ({
                                promotion_id: values?.promotion_id,
                                quantity: variant?.minBuy,
                                id: variant?._id,
                                sc_product_id: variant?.sc_product_id,
                                sc_variant_id: variant?.id,
                                ref_product_id: variant?.ref_product_id,
                                ref_variant_id: variant?.ref_id,
                            }));
                        });
                    }

                    conditionItem.promotion_action_items = promotion_action_items;
                }

                return conditionItem;
            })
        })
    }
    return res
}

export const get_create_gift_campaign_actions_items = (values) => {
    let res = []

    if (values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] != GIFT_APPLY_MODE_OPTIONS[0].value) return res
    if (values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[0].value) {
        const _gift = values[SCRIPT_GIFT_CAMPAIGN.gifts]?.[fixed] || []

        // Xác định loại sản phẩm dựa trên dữ liệu thực tế
        const isScProduct = _gift.length > 0 && _gift[0]?.productVariants;

        if (values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SME || !isScProduct) { // Hành động với sản phẩm kho
            res = _gift.flatMap(p => {
                const variants = p?.sme_catalog_product_variants || []
                return variants.map(variant => {
                    return {
                        promotion_id: values?.promotion_id,
                        quantity: variant?.minBuy,
                        id: variant?._id,
                        sme_product_id: variant?.product_id,
                        sme_product_variant_id: variant?.id,
                    }
                })
            })
        }

        if (values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SC && isScProduct) { // Hành động với sản phẩm sàn
            res = _gift.flatMap(p => {
                const variants = p?.productVariants || []
                return variants.map(variant => {
                    return {
                        promotion_id: values?.promotion_id,
                        quantity: variant?.minBuy,
                        id: variant?._id,
                        sc_product_id: variant?.sc_product_id,
                        sc_variant_id: variant?.id,
                        ref_product_id: variant?.ref_product_id,
                        ref_variant_id: variant?.ref_id,
                    }
                })
            })
        }
    }

    return res;
}

export { prepareForCreate, countStockAvailable, get_sc_variant_asset };

export const hasGiftCampaignSelectedData = (values = {}) => {
    const itemType = values[SCRIPT_GIFT_CAMPAIGN.item_by_type];
    const gifts = values[SCRIPT_GIFT_CAMPAIGN.gifts] || {};
    const products = values[SCRIPT_GIFT_CAMPAIGN.products] || [];
    const scProducts = values[SCRIPT_GIFT_CAMPAIGN.scProducts] || [];

    const hasFixedGift = Array.isArray(gifts[fixed]) && gifts[fixed].length > 0;
    const hasSmeData = products.length > 0 || hasFixedGift;
    const hasScData = scProducts.length > 0 || hasFixedGift;

    let hasData =
        (itemType == TYPE_SME && hasSmeData) ||
        (itemType == TYPE_SC && hasScData);

    if (values[SCRIPT_GIFT_CAMPAIGN.radio_single_1] == GIFT_APPLY_MODE_OPTIONS[1].value) {
        const sameGift = values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1);
        if (sameGift && Array.isArray(gifts[multiple2]) && gifts[multiple2].length > 0) {
            hasData = true;
        }
        if (!sameGift) {
            const otherGiftKeys = Object.keys(gifts || {}).filter(key => ![fixed, multiple2].includes(key));
            if (otherGiftKeys.some(key => Array.isArray(gifts[key]) && gifts[key].length > 0)) {
                hasData = true;
            }
        }
    }

    return hasData;
};

export const resetGiftCampaignSelections = (setFieldValue) => {
    if (typeof setFieldValue !== 'function') return;
    setFieldValue(SCRIPT_GIFT_CAMPAIGN.products, []);
    setFieldValue(SCRIPT_GIFT_CAMPAIGN.scProducts, []);
    setFieldValue(SCRIPT_GIFT_CAMPAIGN.gifts, {});
};

export const clearGiftCampaignChannelsAndStores = (
    setFieldValue,
    {
        channelFieldName,
        storeFieldName,
        clearChannel = true,
        clearStore = true
    } = {}
) => {
    if (typeof setFieldValue !== 'function') return;

    if (clearChannel && channelFieldName) {
        setFieldValue(channelFieldName, []);
    }
    if (clearStore && storeFieldName) {
        setFieldValue(storeFieldName, []);
    }
};

export const script = {
    radio_single_1: 'radio_single_1', // Tặng quà cố định (đơn hàng): 1 - Tặng quà theo từng sản phẩm: 2
    check_1: 'check_1', // là 1 mảng [1, 2]  Tặng quà giống nhau (sản phẩm): 1 - Tặng quà gấp bội (sản phẩm): 2
    check_other: 'check_other',
    gifts: 'gifts', // Quà tặng

    item_by_type: 'item_by_type', // Sản phẩm kho: 1 - Sản phẩm sàn: 2
    check_product: 'check_product', // Chọn sản phẩm chính
    check_channel: 'check_channel', // Chọn kênh
    check_store: 'check_store', // Chọn cửa hàng
    check_minPrice: 'check_minPrice', // Chọn giá trị tối thiểu
    check_minProductQuantity: 'check_minProductQuantity', // Chọn số lượng sản phẩm tối thiểu
    check_timeHappening: 'check_timeHappening', // Chọn thời gian
}