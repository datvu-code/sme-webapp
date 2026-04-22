import query_scGetSmeProductByListId2 from "../../../../graphql/query_scGetSmeProductByListId2";
import query_sme_catalog_product_v3 from "../../../../graphql/query_sme_catalog_product_v3";
import { ACT_TYPE_FIXED, PARALLEL_OPTIONS, TYPE_SC, TYPE_SME } from "./constant";
import client from "../../../../apollo";
import { ASSIGN, customer_tag, SCRIPT_GIFT_CAMPAIGN, TAG, type_crm } from "./scripts";
import query_crmGetCustomersUnified from "../../../../graphql/query_crmGetCustomersUnified";
import query_crmGetTag from "../../../../graphql/query_crmGetTag";


export const get_init_base_info_gift_campaign = (detail, isCopy = false) => {
    const start = !!detail?.start_date ? new Date(detail?.start_date * 1000) : null;
    const end = !!detail?.end_date ? new Date(detail?.end_date * 1000) : null;
    return {
        [SCRIPT_GIFT_CAMPAIGN.name]: (isCopy ? "Sao chép " : "") + detail?.name,
        [SCRIPT_GIFT_CAMPAIGN.timeHappening]: isCopy ? [] : (!!start && !!end) ? [start, end] : [],
        [SCRIPT_GIFT_CAMPAIGN.item_by_type]: detail?.cond_product_type,
        promotion_id: isCopy ? null : detail?.id,
        text_status: isCopy ? null : detail?.text_status,
        color_status: isCopy ? null : detail?.color_status,
        [SCRIPT_GIFT_CAMPAIGN.check_other]: detail?.apply_mode == PARALLEL_OPTIONS ? [1] : [],
    }
}

export const get_init_condition_crm_gift_campaign = async (detail) => {
    // Xử lý format mới: cond_crm là array với key/values
    if (detail?.cond_crm && Array.isArray(detail.cond_crm) && detail.cond_crm.length > 0) {
        const summary = [];

        for (const item of detail.cond_crm) {
            const { key, values } = item || {};
            if (!key || !values || !Array.isArray(values) || values.length === 0) continue;

            if (key === 'tags') {
                // Query API để lấy title của các tag
                // values là array string như ["171", "172"]
                const tagIds = values.map(v => Number(v)).filter(v => !isNaN(v));
                if (tagIds.length === 0) continue;

                const { data } = await client.query({
                    query: query_crmGetTag,
                    variables: {
                        list_id: tagIds
                    },
                    fetchPolicy: "network-only",
                });
                const tagTitles = (data?.crmGetTag || [])
                    .map(tag => tag.title)
                    .filter(Boolean)
                    .join(', ');

                summary.push({
                    id: 'tags',
                    field: 'tags',
                    value: values.join(','), // values đã là array string
                    _label: `Tag: ${tagTitles}`,
                });
            } else if (key === 'unified_version') {
                // Map unified_version -> typeCustomer
                // "1" = Khách hàng mới, "0" = Khách hàng cũ
                const customerTypeLabels = {
                    "1": 'Khách hàng mới',
                    "0": 'Khách hàng cũ'
                };

                const labels = values
                    .map(v => customerTypeLabels[v])
                    .filter(Boolean)
                    .join(', ');

                summary.push({
                    id: 'typeCustomer',
                    field: 'typeCustomer',
                    value: values.join(','), // values đã là array string
                    _label: `Loại khách hàng: ${labels}`,
                });
            }
        }

        return {
            [SCRIPT_GIFT_CAMPAIGN.check_crm_customer]: summary.length > 0,
            [SCRIPT_GIFT_CAMPAIGN.crm_customer]: summary,
            [type_crm]: TAG
        };
    }

    // Fallback: Xử lý format cũ (cond_crm_ids cho ASSIGN)
    const _type_crm = !!detail?.cond_crm_ids?.length ? ASSIGN : null;
    let _cond_crm_customer = [];

    if (_type_crm === ASSIGN) {
        const { data } = await client.query({
            query: query_crmGetCustomersUnified,
            variables: {
                page: 1,
                per_page: 1000,
                list_id: detail?.cond_crm_ids
            },
            fetchPolicy: "network-only",
        });
        _cond_crm_customer = (data?.crmGetCustomersUnified?.customers || []).map(c => get_crm_customer_option(c));
    }

    return {
        [SCRIPT_GIFT_CAMPAIGN.check_crm_customer]: !!_type_crm,
        [SCRIPT_GIFT_CAMPAIGN.crm_customer]: _cond_crm_customer,
        [type_crm]: _type_crm || null
    };
}

export const get_crm_customer_option = (c) => {
    return {
        ...c,
        [customer_tag]: c?.id,
    }
}

export const get_init_condition_gift_campaign = (detail) => {
    return {
        [SCRIPT_GIFT_CAMPAIGN.check_product]: !!detail?.promotionConditionsItems?.length,
        [SCRIPT_GIFT_CAMPAIGN.check_minPrice]: !!detail?.cond_min_order_amount,
        [SCRIPT_GIFT_CAMPAIGN.minPrice]: detail?.cond_min_order_amount ?? 0,
        [SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity]: !!detail?.cond_min_product_quantity,
        [SCRIPT_GIFT_CAMPAIGN.minProductQuantity]: detail?.cond_min_product_quantity ?? 0,
    }
}


export const get_channel_option = (_channel) => {
    return {
        label: _channel?.name,
        logo: _channel?.logo_asset_url,
        value: _channel?.code
    }
}

export const get_store_option = (_store, option_channel) => {
    return {
        label: _store?.name,
        logo: option_channel?.logo,
        value: _store?.id,
        channel: option_channel?.value
    }
}

export const get_init_condition_channel_and_store_promotion = (detail, dataStore) => {
    const channels = dataStore?.op_connector_channels || [];
    const stores = dataStore?.sc_stores || []
    return {
        [SCRIPT_GIFT_CAMPAIGN.check_channel]: !!detail?.cond_connector_channel_codes?.length,
        [SCRIPT_GIFT_CAMPAIGN.channel]: (detail?.cond_connector_channel_codes || [])?.map(code => {
            return get_channel_option(channels.find(c => c?.code == code))
        }) || [],
        [SCRIPT_GIFT_CAMPAIGN.check_store]: !!detail?.cond_store_ids?.length,
        [SCRIPT_GIFT_CAMPAIGN.store]: (detail?.cond_store_ids || [])?.map(id => {
            const _store = stores.find(s => s?.id == id)
            const _channel = channels.find(c => c?.code == _store?.connector_channel_code)
            return get_store_option(_store, get_channel_option(_channel))
        }) || []
    }
}

export const get_init_action_gift_campaign = (detail) => {
    const check_1 = [];
    if (detail?.act_fixed_gift == ACT_TYPE_FIXED) return {
        [SCRIPT_GIFT_CAMPAIGN.radio_single_1]: detail?.act_fixed_gift,
        [SCRIPT_GIFT_CAMPAIGN.check_1]: [],
        [SCRIPT_GIFT_CAMPAIGN.maxOfGift]: detail?.max_of_gifts ?? 1,
    };
    if (detail?.act_is_multiple == 1) check_1.push(2);
    if (detail?.act_same_reward == 1) check_1.push(1);

    return {
        [SCRIPT_GIFT_CAMPAIGN.radio_single_1]: detail?.act_fixed_gift,
        [SCRIPT_GIFT_CAMPAIGN.check_1]: check_1,
        [SCRIPT_GIFT_CAMPAIGN.maxOfGift]: detail?.max_of_gifts ?? 1,
    }
}

export const get_init_products_gift_campaign = async (detail, isCopy = false) => {
    const promotionConditionsItems = detail?.promotionConditionsItems || [];
    const productType = detail?.cond_product_type;

    // Lấy id sản phẩn sme của điều kiện
    const cond_sme_product_ids = promotionConditionsItems.map(i => i?.sme_product_id).filter(Boolean);

    // Lấy id sản phẩn sc của điều kiện
    const cond_sc_product_ids = promotionConditionsItems.map(i => i?.sc_product_id).filter(Boolean);

    // XỬ LÝ SẢN PHẨM KHO (SME)
    if (productType === TYPE_SME && cond_sme_product_ids.length) {

        // Query sản phẩm SME
        const { data } = await client.query({
            query: query_sme_catalog_product_v3,
            variables: { where: { id: { _in: cond_sme_product_ids } } },
            fetchPolicy: "network-only",
        });

        const smeProducts = data?.sme_catalog_product || [];

        // map variant sme_variant_id → condition item
        const map_variant = {};
        promotionConditionsItems.forEach(item => {
            if (item?.sme_product_variant_id) {
                map_variant[item.sme_product_variant_id] = item;
            }
        });

        const _condition_sme_items = smeProducts.map(p => {
            const variants = (p?.sme_catalog_product_variants || [])
                .filter(v => map_variant[v.id])
                .map(v => ({
                    ...v,
                    _disable: false,
                    minBuy: map_variant[v.id].min_required_quantity,
                    _id: isCopy ? null : map_variant[v.id]?.id,
                }));

            return { ...p, sme_catalog_product_variants: variants };
        });

        return { [SCRIPT_GIFT_CAMPAIGN.products]: _condition_sme_items, [SCRIPT_GIFT_CAMPAIGN.scProducts]: [] };
    }


    // XỬ LÝ SẢN PHẨM SÀN (SC)
    if (productType === TYPE_SC && cond_sc_product_ids.length) {

        const { data } = await client.query({
            query: query_scGetSmeProductByListId2,
            variables: { list_product_id: cond_sc_product_ids },
            fetchPolicy: "network-only",
        });

        const scProducts = data?.scGetSmeProductByListId || [];

        // map variant sc_variant_id → condition item
        const map_variant = {};
        promotionConditionsItems.forEach(item => {
            if (item?.sc_variant_id) {
                map_variant[item.sc_variant_id] = item;
            }
        });

        const _condition_sc_items = scProducts.map(p => {
            const variants = (p?.productVariants || [])
                .filter(v => map_variant[v.id])
                .map(v => ({
                    ...v,
                    _disable: false,
                    minBuy: map_variant[v.id].min_required_quantity,
                    _id: isCopy ? null : map_variant[v.id]?.id,
                }));

            return { ...p, productVariants: variants };
        });

        return { [SCRIPT_GIFT_CAMPAIGN.products]: [], [SCRIPT_GIFT_CAMPAIGN.scProducts]: _condition_sc_items };
    }

    return { [SCRIPT_GIFT_CAMPAIGN.products]: [], [SCRIPT_GIFT_CAMPAIGN.scProducts]: [] };
};


export const get_init_gifts_gift_campaign = async (detail) => {
    const actionItems = detail?.promotionActionsItems || [];
    const conditionItems = detail?.promotionConditionsItems || [];
    const productType = detail?.cond_product_type; // TYPE_SME hoặc TYPE_SC
    const isSameReward = detail?.act_same_reward == 1;

    // Lấy danh sách product ids từ actionItems
    const smeProductIds = actionItems.map(a => a.sme_product_id).filter(Boolean);
    const scProductIds = actionItems.map(a => a.sc_product_id).filter(Boolean);

    // Query SME products
    const { data: smeData } = await client.query({
        query: query_sme_catalog_product_v3,
        variables: { where: { id: { _in: smeProductIds } } },
        fetchPolicy: "network-only",
    });
    const smeProducts = smeData?.sme_catalog_product || [];

    // Query SC products
    const { data: scData } = await client.query({
        query: query_scGetSmeProductByListId2,
        variables: { list_product_id: scProductIds },
        fetchPolicy: "network-only",
    });
    const scProducts = scData?.scGetSmeProductByListId || [];

    // Kết quả gifts
    const gifts = {};

    //1. Xử lý fixed gifts (gifts['fixed'])
    const addFixedGifts = () => {
        if ((!productType || productType === TYPE_SME) && smeProductIds.length) {
            // map variantId -> actionItem
            const variantMap = {};
            actionItems.forEach(item => {
                if (item?.sme_product_variant_id) {
                    variantMap[item.sme_product_variant_id] = item;
                }
            });

            const fixed = smeProducts.map(product => {
                const variants = (product.sme_catalog_product_variants || [])
                    .filter(v => variantMap[v.id])
                    .map(v => ({
                        ...v,
                        minBuy: variantMap[v.id]?.quantity, // quantity từ actionItem
                    }));

                return variants.length ? { ...product, sme_catalog_product_variants: variants } : null;
            }).filter(Boolean);

            gifts['fixed'] = fixed;
        }

        if (productType === TYPE_SC && scProductIds.length) {
            const variantMap = {};
            actionItems.forEach(item => {
                if (item?.sc_variant_id) variantMap[item.sc_variant_id] = item;
            });

            const fixed = scProducts.map(product => {
                const variants = (product.productVariants || [])
                    .filter(v => variantMap[v.id])
                    .map(v => ({
                        ...v,
                        minBuy: variantMap[v.id]?.quantity,
                    }));

                return variants.length ? { ...product, productVariants: variants } : null;
            }).filter(Boolean);

            gifts['fixed'] = fixed;
        }
    };

    if (detail.act_fixed_gift == ACT_TYPE_FIXED) {
        addFixedGifts();
    }

    // 2. Case isSameReward (gifts['multiple2'])

    if (isSameReward) {
        // map tất cả variantId trong promotionConditionsItems -> actionItem
        const variantMap = {};
        conditionItems.forEach(cond => {
            (cond.promotionActionItems || []).forEach(item => {
                if (item?.sme_product_variant_id) variantMap[item.sme_product_variant_id] = item;
                if (item?.sc_variant_id) variantMap[item.sc_variant_id] = item;
            });
        });

        // Gán gifts['multiple2'] cho SME
        if (productType === TYPE_SME && smeProducts.length) {
            const multiple2 = smeProducts.map(product => {
                const variants = (product.sme_catalog_product_variants || [])
                    .filter(v => variantMap[v.id])
                    .map(v => ({ ...v, minBuy: variantMap[v.id]?.quantity }));

                return variants.length ? { ...product, sme_catalog_product_variants: variants } : null;
            }).filter(Boolean);

            gifts['multiple2'] = multiple2;
        }

        // Gán gifts['multiple2'] cho SC
        if (productType === TYPE_SC && scProducts.length) {
            const multiple2 = scProducts.map(product => {
                const variants = (product.productVariants || [])
                    .filter(v => variantMap[v.id])
                    .map(v => ({ ...v, minBuy: variantMap[v.id]?.quantity }));

                return variants.length ? { ...product, productVariants: variants } : null;
            }).filter(Boolean);

            gifts['multiple2'] = multiple2;
        }
    }


    // 3. Case !isSameReward (gifts theo từng variantId riêng)

    if (!isSameReward) {
        conditionItems.forEach(cond => {
            const mainVariantId = cond.sme_product_variant_id || cond.sc_variant_id;
            if (!mainVariantId) return;

            const actionItemsForCond = cond.promotionActionItems || [];
            const actionVariantIds = actionItemsForCond.map(a => a.sme_product_variant_id || a.sc_variant_id);

            const matchedProducts = [];

            // SME Products
            if (productType === TYPE_SME) {
                smeProducts.forEach(product => {
                    const variants = (product.sme_catalog_product_variants || [])
                        .filter(v => actionVariantIds.includes(v.id))
                        .map(v => {
                            const item = actionItemsForCond.find(a => a.sme_product_variant_id === v.id);
                            return { ...v, minBuy: item?.quantity };
                        });

                    if (variants.length) matchedProducts.push({ ...product, sme_catalog_product_variants: variants });
                });
            }

            // SC Products
            if (productType === TYPE_SC) {
                scProducts.forEach(product => {
                    const variants = (product.productVariants || [])
                        .filter(v => actionVariantIds.includes(v.id))
                        .map(v => {
                            const item = actionItemsForCond.find(a => a.sc_variant_id === v.id);
                            return { ...v, minBuy: item?.quantity };
                        });

                    if (variants.length) matchedProducts.push({ ...product, productVariants: variants });
                });
            }

            // Gán cho key variantId
            gifts[mainVariantId] = matchedProducts;
        });
    }

    return { [SCRIPT_GIFT_CAMPAIGN.gifts]: gifts };
};



