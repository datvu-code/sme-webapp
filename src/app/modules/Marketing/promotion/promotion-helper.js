import React from "react";
import { FormattedMessage } from "react-intl";
import { PROMOTION_SCRIPT, action_items, added_amount, added_percent, condition_sc_items, condition_sme_items, customer_tag, get_action_item_key_discount, get_condition_item_key, min_buy, type_crm } from "./promotion-script";
import dayjs from "dayjs";
import client from "../../../../apollo";
import query_sme_catalog_product_v3 from "../../../../graphql/query_sme_catalog_product_v3";
import query_scGetSmeProductByListId2 from "../../../../graphql/query_scGetSmeProductByListId2";
import query_crmGetTag from "../../../../graphql/query_crmGetTag";
import query_crmGetCustomersUnified2 from "../../../../graphql/query_crmGetCustomersUnified2";

export const TYPE_SME = 'warehouse';
export const TYPE_SC = 'platform';
export const MAX_CHAR_CODE = 8;
export const MAX_CHAR_NAME = 120;
export const RADIO_TYPE_PRODUCT = [
    {
        value: TYPE_SME,
        label: <FormattedMessage defaultMessage="Sản phẩm kho" />,
    },
    {
        value: TYPE_SC,
        label: <FormattedMessage defaultMessage="Sản phẩm sàn" />,
    },
];

export const TYPE_PRODUCT = 'product'
export const TYPE_ORDER = 'order'
export const ACT_TYPE_APPLY = [
    {
        value: TYPE_PRODUCT,
        label: <FormattedMessage defaultMessage="Giảm giá sản phẩm" />,
    },
    {
        value: TYPE_ORDER,
        label: <FormattedMessage defaultMessage="Giảm giá đơn hàng" />,
    },
];
export const DISPLAY_MODE_PUBLIC = 'public';
export const DISPLAY_MODE_PRIVATE = 'private';
export const ACT_DISPLAY_MODE = [
    {
        value: DISPLAY_MODE_PUBLIC,
        label: <FormattedMessage defaultMessage="Hiển thị nhiều nơi" />,
        tooltip: <FormattedMessage defaultMessage="Voucher sẽ được hiển thị tự động trên trang chủ của Shop, trang chi tiết sản phẩm, trang thông tin giỏ hàng." />
    },
    {
        value: DISPLAY_MODE_PRIVATE,
        label: <FormattedMessage defaultMessage="Không công khai" />,
        tooltip: <FormattedMessage defaultMessage="Voucher áp dụng cho nhóm khách hàng Shop muốn thông qua mã voucher, không được hiển thị công khai trên trang chủ của Shop, trang chi tiết sản phẩm, trang thông tin giỏ hàng." />
    },
];

export const TYPE_PERCENTAGE = 'percentage'
export const TYPE_AMOUNT = 'amount'
export const ACT_DISCOUNT_TYPE = [
    {
        value: TYPE_PERCENTAGE,
        label: <FormattedMessage defaultMessage="Theo phần trăm" />,
    },
    {
        value: TYPE_AMOUNT,
        label: <FormattedMessage defaultMessage="Theo số tiền" />,
    },
];

export const TYPE_LIMIT = 2;
export const TYPE_NO_LIMIT = 1
export const OPTIONS_TYPE_LIMIT = [
    { value: TYPE_NO_LIMIT, label: <FormattedMessage defaultMessage='Không giới hạn' /> },
    { value: TYPE_LIMIT, label: <FormattedMessage defaultMessage='Giới hạn' /> }
];

export const countStockAvailable = (inventories = []) => {
    let total = 0;
    // eslint-disable-next-line no-unused-expressions
    inventories?.forEach(i => {
        total += i?.stock_available
    })
    return total
}

export const PREHANDLE_STATUS = {
    MISS_PRODUCT: 1,
    MISS_FIELD: 2,
    MISS_CRM: 3
}

export const MESSAGE_OUT_OF_STOCK = <FormattedMessage defaultMessage="Số lượng mua tối thiểu không vượt quá Có sẵn" />
const MESSAGE_INVALID_DISCOUNT_PERCENT = <FormattedMessage defaultMessage="Giảm giá phải lớn hơn 0% và nhỏ hơn 100%" />
const MAX_PRICE = 120000000; //120.000.000
const MESSAGE_INVALID_DISCOUNT_AMOUNT = <FormattedMessage defaultMessage="Giảm giá phải lớn hơn 0đ và tối đa 120.000.000đ" />
export const prepareForCreate = async (validateForm, values, setErrors, handleSubmit) => {
    const errors = await validateForm(values);
    const _errors = {};
    const is_type_sc = values[PROMOTION_SCRIPT.cond_product_type] == TYPE_SC;
    const is_type_sme = values[PROMOTION_SCRIPT.cond_product_type] == TYPE_SME;
    const res = []

    const timeHappening = values[PROMOTION_SCRIPT.range_time];
    if (timeHappening?.length == 2) {
        const start = timeHappening[0];
        const end = timeHappening[1];
        if (new Date(start).getTime() > new Date(end).getTime())
            _errors[PROMOTION_SCRIPT.range_time] = "Thời gian kết thúc phải lớn hơn thời gian bắt đầu"
        if (new Date(start).getTime() < Date.now())
            _errors[PROMOTION_SCRIPT.range_time] = "Thời gian bắt đầu phải lớn hơn thời gian hiện tại"
    }
    else {
        _errors[PROMOTION_SCRIPT.range_time] = "Vui lòng chọn thời gian diễn ra"
    }
    const variants = is_type_sme ? (values[condition_sme_items]?.map(p => p?.sme_catalog_product_variants)?.flat() || []) :
        is_type_sc ? (values[condition_sc_items]?.map(p => p?.productVariants)?.flat() || []) : [];
    if (!!values[PROMOTION_SCRIPT.cond_product_type_enable] && variants?.length == 0) {
        res.push(PREHANDLE_STATUS.MISS_PRODUCT)
    }

    if (!!values[PROMOTION_SCRIPT.cond_crm_customer_enable] && !values[PROMOTION_SCRIPT.cond_crm_customer]?.length) {
        res.push(PREHANDLE_STATUS.MISS_CRM)
    }

    // eslint-disable-next-line no-unused-expressions
    variants?.forEach(v => {
        const _key = get_condition_item_key(v?.id)
        if (is_type_sme && v?.[min_buy] > countStockAvailable(v?.inventories)) _errors[_key] = MESSAGE_OUT_OF_STOCK
        if (is_type_sc && v?.[min_buy] > v?.sellable_stock) _errors[_key] = MESSAGE_OUT_OF_STOCK
    })

    const isTypeAmount = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_AMOUNT
    const isTypePercent = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE

    const action_variants = (values[action_items] || [])?.map(p => p?.sme_catalog_product_variants)?.flat();
    action_variants.forEach(v => {
        const _key = get_action_item_key_discount(v)
        // const variant_price = get_sme_variant_price(v)
        if (isTypeAmount && (v?.[added_amount] > MAX_PRICE || v?.[added_amount] < 0)) _errors[_key] = MESSAGE_INVALID_DISCOUNT_AMOUNT
        // if (isTypeAmount && (v?.[added_amount] > variant_price || v?.[added_amount] < 0)) _errors[_key] = MESSAGE_INVALID_DISCOUNT_AMOUNT
        if (isTypePercent && (v?.[added_percent] > 100 || v?.[added_percent] <= 0)) _errors[_key] = MESSAGE_INVALID_DISCOUNT_PERCENT
    })
    if (values[PROMOTION_SCRIPT.act_type_apply] == TYPE_PRODUCT && !action_variants?.length) {
        res.push(PREHANDLE_STATUS.MISS_PRODUCT)
    }
    if (Object.values({ ...errors, ..._errors }).length > 0) {
        console.log("validate error:", { ...errors, ..._errors });
        handleSubmit();
        setErrors({ ...errors, ..._errors }) // _errors được dùng để check chỗ này thôi
        res.push(PREHANDLE_STATUS.MISS_FIELD)
    }

    return res;
}

export const get_sme_variant_price = (variant) => {
    return Number(variant.price || 0)
}

export const PROMOTION_TYPE = [
    {
        label: 'Chương trình Voucher',
        value: 'voucher',
        title: 'Voucher'
    },
    {
        label: 'Chương trình Discount',
        value: 'discount',
        title: 'Discount'
    },
    {
        label: 'Chương trình Quà tặng',
        value: 'gift',
        title: <FormattedMessage defaultMessage='Quà tặng' />
    }
]

export const APPLY_MODE = [{
    label: <FormattedMessage defaultMessage="Chương trình đồng thời" />,
    value: "parallel"
},
{
    label: <FormattedMessage defaultMessage="Chương trình ưu tiên" />,
    value: "priority"
}]

export const STATUS_UPCOMING = "upcoming";
export const STATUS_ONGOING = "ongoing";
export const STATUS_FINISHED = "finished";
export const TAB_STATUS = [{
    title: <FormattedMessage defaultMessage="Tất cả" />,
    status: '',
    sub: []
},
{
    title: <FormattedMessage defaultMessage="Sắp diễn ra" />,
    status: STATUS_UPCOMING,
    sub: []
},
{
    title: <FormattedMessage defaultMessage="Đang diễn ra" />,
    status: STATUS_ONGOING,
    sub: []
},
{
    title: <FormattedMessage defaultMessage="Đã kết thúc" />,
    status: STATUS_FINISHED,
    sub: []
}]

export const PRIORITY = [
    { value: 1, label: 1 },
    { value: 2, label: 2 },
    { value: 3, label: 3 },
    { value: 4, label: 4 },
    { value: 5, label: 5 },
    { value: 6, label: 6 },
    { value: 7, label: 7 },
    { value: 8, label: 8 },
    { value: 9, label: 9 },
    { value: 10, label: 10 },
    { value: 11, label: 11 },
    { value: 12, label: 12 },
    { value: 13, label: 13 },
    { value: 14, label: 14 },
    { value: 15, label: 15 },
    { value: 16, label: 16 },
    { value: 17, label: 17 },
    { value: 18, label: 18 },
    { value: 19, label: 19 },
    { value: 20, label: 20 },
    { value: 21, label: 21 },
    { value: 22, label: 22 },
    { value: 23, label: 23 },
    { value: 24, label: 24 },
    { value: 25, label: 25 },
    { value: 26, label: 26 },
    { value: 27, label: 27 },
    { value: 28, label: 28 },
    { value: 29, label: 29 },
    { value: 30, label: 30 },
    { value: 31, label: 31 },
    { value: 32, label: 32 },
    { value: 33, label: 33 },
    { value: 34, label: 34 },
    { value: 35, label: 35 },
    { value: 36, label: 36 },
    { value: 37, label: 37 },
    { value: 38, label: 38 },
    { value: 39, label: 39 },
    { value: 40, label: 40 },
    { value: 41, label: 41 },
    { value: 42, label: 42 },
    { value: 43, label: 43 },
    { value: 44, label: 44 },
    { value: 45, label: 45 },
    { value: 46, label: 46 },
    { value: 47, label: 47 },
    { value: 48, label: 48 },
    { value: 49, label: 49 },
    { value: 50, label: 50 },
];

export const OPTIONS_TYPE_PROMOTION = [
    {
        title: <FormattedMessage defaultMessage='Giảm giá sản phẩm' />,
        label: 'Giảm giá sản phẩm',
        type: 'voucher',
        sourceIcon: '/media/menu/ic_voucher.svg',
        basePath: '/marketing/promotion/create-voucher',
    },
];
export const TAG = 'tag';
export const ASSIGN = 'assign';

export const get_create_promotion_actions_items = (values) => {
    if (values[PROMOTION_SCRIPT.act_type_apply] == TYPE_ORDER) return [];
    const _products = values[action_items] || [];
    const isTypeAmount = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_AMOUNT
    const isTypePercent = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE

    const res = _products.flatMap(p => {
        const variants = p?.sme_catalog_product_variants ?? [];
        return variants.map(variant => {
            return {
                ...(isTypeAmount ? { discount_price: variant[added_amount] } : {}),
                ...(isTypePercent ? { discount_percent: variant[added_percent] } : {}),
                id: variant?._id,
                promotion_id: values?.promotion_id,
                sc_product_id: null,
                sc_variant_id: null,
                sme_product_id: variant?.product_id,
                sme_product_variant_id: variant?.id
            }
        })
    })
    console.log("get_create_promotion_actions_items", res);
    return res;
}

export const get_create_promotion_conditions_items = (values) => {
    let res = []
    if (!values[PROMOTION_SCRIPT.cond_product_type_enable]) return res
    if (values[PROMOTION_SCRIPT.cond_product_type] == TYPE_SME) {
        const _products = values[condition_sme_items] || []// data từ api sme_catalog_product
        res = _products.flatMap(p => {
            const variants = p?.sme_catalog_product_variants || []
            return variants.map(variant => {
                return {
                    id: variant?._id,
                    min_required_quantity: variant[min_buy],
                    promotion_id: values?.promotion_id,
                    sc_product_id: null,
                    sc_variant_id: null,
                    sme_product_id: variant?.product_id,
                    sme_product_variant_id: variant?.id
                }
            })
        })
    }
    else if (values[PROMOTION_SCRIPT.cond_product_type] == TYPE_SC) {
        const _products = values[condition_sc_items] || []
        res = _products.flatMap(p => {
            const variants = p?.productVariants || []
            return variants.map(variant => {
                return {
                    id: variant?._id,
                    min_required_quantity: variant[min_buy],
                    promotion_id: values?.promotion_id,
                    sc_product_id: variant?.sc_product_id,
                    sc_variant_id: variant?.id,
                    sme_product_id: null,
                    sme_product_variant_id: null,
                    ref_product_id: variant?.ref_product_id,
                    ref_variant_id: variant?.ref_id,
                }
            })
        })
    }
    console.log("get_create_promotion_conditions_items", res);
    return res
}

export const get_create_promotion_info = (values) => {
    const timeHappening = values[PROMOTION_SCRIPT.range_time];
    // vào được đến hàm này là phải có timeHappening
    const start = timeHappening[0];
    const end = timeHappening[1];
    const _type_crm = values[type_crm];

    const channelAll = values[PROMOTION_SCRIPT.cond_channel]?.find(c => c?.value == "all")
    const channel = !!channelAll ? channelAll?.secondaryValue : (values[PROMOTION_SCRIPT.cond_channel] ?? [])?.map(c => c?.value)
    const storeAll = values[PROMOTION_SCRIPT.cond_store]?.find(c => c?.value == "all")
    const store = !!storeAll ? storeAll?.secondaryValue : (values[PROMOTION_SCRIPT.cond_store] ?? [])?.map(c => c?.value)

    const res = {
        id: values?.promotion_id,
        code: values[PROMOTION_SCRIPT.code],
        name: values[PROMOTION_SCRIPT.name],
        start_date: dayjs(start).unix(),
        end_date: dayjs(end).unix(),
        // condition
        cond_product_type: values[PROMOTION_SCRIPT.cond_product_type_enable] ? values[PROMOTION_SCRIPT.cond_product_type] : null,
        cond_connector_channel_codes: values[PROMOTION_SCRIPT.cond_channel_enable] ? channel : null,
        cond_store_ids: values[PROMOTION_SCRIPT.cond_store_enable] ? store : null,
        cond_min_order_amount: values[PROMOTION_SCRIPT.cond_min_order_amount_enable] ? values[PROMOTION_SCRIPT.cond_min_order_amount] : null,
        cond_min_product_quantity: values[PROMOTION_SCRIPT.cond_min_product_quantity_enable] ? values[PROMOTION_SCRIPT.cond_min_product_quantity] : null,
        ...(_type_crm == ASSIGN ? { cond_crm_ids: values[PROMOTION_SCRIPT.cond_crm_customer_enable] ? values[PROMOTION_SCRIPT.cond_crm_customer]?.map(c => c?.value) : null } : {}),
        ...(_type_crm == TAG ? { cond_crm_tags: values[PROMOTION_SCRIPT.cond_crm_customer_enable] ? values[PROMOTION_SCRIPT.cond_crm_customer]?.map(c => c?.value) : null } : {}),
        // action
        act_type_apply: values[PROMOTION_SCRIPT.act_type_apply],
        act_discount_type: values[PROMOTION_SCRIPT.act_discount_type],
        display_mode: values[PROMOTION_SCRIPT.act_display_mode],
        ...(values[PROMOTION_SCRIPT.act_type_apply] == TYPE_ORDER ? {
            ...(values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE ? { act_discount_percent: values[PROMOTION_SCRIPT.act_discount] } : {}),
            ...(values[PROMOTION_SCRIPT.act_discount_type] == TYPE_AMOUNT ? { act_discount_price: values[PROMOTION_SCRIPT.act_discount] } : {}),
            act_max_discount_price: values[PROMOTION_SCRIPT.act_max_discount_price]?.value == TYPE_NO_LIMIT ? null : values[PROMOTION_SCRIPT.act_max_discount_price_value]
        } : {}),
        type: "voucher"
    }
    console.log("get_create_promotion_info", res);
    return res
}

// -------------------------- init values --------------------------------
export const get_init_base_info_promotion = (detail, isCopy = false) => {
    const start = !!detail?.start_date ? new Date(detail?.start_date * 1000) : null;
    const end = !!detail?.end_date ? new Date(detail?.end_date * 1000) : null;
    return {
        [PROMOTION_SCRIPT.name]: (isCopy ? "Sao chép " : "") + detail?.name,
        [PROMOTION_SCRIPT.code]: detail?.code,
        [PROMOTION_SCRIPT.range_time]: (!!start && !!end) ? [start, end] : null,
        promotion_id: isCopy ? null : detail?.id,
        color_status: isCopy ? "" : detail?.color_status,
        text_status: isCopy ? "" : detail?.text_status
    }
}

export const get_init_condition_promotion = (detail) => {
    return {
        [PROMOTION_SCRIPT.cond_product_type_enable]: !!detail?.cond_product_type,
        [PROMOTION_SCRIPT.cond_product_type]: detail?.cond_product_type,
        [PROMOTION_SCRIPT.cond_min_order_amount_enable]: !!detail?.cond_min_order_amount,
        [PROMOTION_SCRIPT.cond_min_order_amount]: detail?.cond_min_order_amount || null, // case = 0
        [PROMOTION_SCRIPT.cond_min_product_quantity_enable]: !!detail?.cond_min_product_quantity,
        [PROMOTION_SCRIPT.cond_min_product_quantity]: detail?.cond_min_product_quantity || null,
    }
}


export const get_init_condition_channel_and_store_promotion = (detail, dataStore) => {
    const channels = dataStore?.op_connector_channels || [];
    const stores = dataStore?.sc_stores || []
    return {
        [PROMOTION_SCRIPT.cond_channel_enable]: !!detail?.cond_connector_channel_codes?.length,
        [PROMOTION_SCRIPT.cond_channel]: (detail?.cond_connector_channel_codes || [])?.map(code => {
            return get_channel_option(channels.find(c => c?.code == code))
        }),
        [PROMOTION_SCRIPT.cond_store_enable]: !!detail?.cond_store_ids?.length,
        [PROMOTION_SCRIPT.cond_store]: (detail?.cond_store_ids || [])?.map(id => {
            const _store = stores.find(s => s?.id == id)
            const _channel = channels.find(c => c?.code == _store?.connector_channel_code)
            return get_store_option(_store, get_channel_option(_channel))
        })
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

export const get_init_condition_crm_promotion = async (detail) => {
    const _type_crm = !!detail?.cond_crm_tags?.length ? TAG : !!detail?.cond_crm_ids?.length ? ASSIGN : null
    let _cond_crm_customer = [];
    if (_type_crm == TAG) {
        const { data } = await client.query({
            query: query_crmGetTag,
            variables: {
                list_id: (detail?.cond_crm_tags || []).map(_ => Number(_))
            },
            fetchPolicy: "network-only",
        });
        _cond_crm_customer = (data?.crmGetTag || []).map(tag => get_crm_tag_option(tag))
    }
    if (_type_crm == ASSIGN) {
        const { data } = await client.query({
            query: query_crmGetCustomersUnified2,
            variables: {
                page: 1,
                per_page: 1000, // chú ý con số này
                list_id: detail?.cond_crm_ids
            },
            fetchPolicy: "network-only",
        });
        _cond_crm_customer = (data?.crmGetCustomersUnified?.customers || []).map(c => get_crm_customer_option(c))
    }

    return {
        [type_crm]: _type_crm,
        [PROMOTION_SCRIPT.cond_crm_customer_enable]: !!_type_crm,
        [PROMOTION_SCRIPT.cond_crm_customer]: _cond_crm_customer
    }
}

export const get_init_action_promotion = (detail) => {
    return {
        [PROMOTION_SCRIPT.act_type_apply]: detail?.act_type_apply,
        [PROMOTION_SCRIPT.act_discount_type]: detail?.act_discount_type,
        [PROMOTION_SCRIPT.act_display_mode]: detail?.display_mode || DISPLAY_MODE_PUBLIC,
        [PROMOTION_SCRIPT.act_discount]: detail?.act_discount_type == TYPE_AMOUNT ? detail?.act_discount_price : detail?.act_discount_percent,
        [PROMOTION_SCRIPT.act_max_discount_price]: !!detail?.act_max_discount_price ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0],
        [PROMOTION_SCRIPT.act_max_discount_price_value]: detail?.act_max_discount_price
    }
}

export const get_init_items_promotion = async (detail, isCopy = false) => {
    let _action_items = []
    let _condition_sme_items = []
    let _condition_sc_items = []

    const promotionConditionsItems = detail?.promotionConditionsItems || [];
    const cond_sme_product_ids = promotionConditionsItems?.map(_ => _?.sme_product_id)?.filter(Boolean)
    const cond_sc_product_ids = promotionConditionsItems?.map(_ => _?.sc_product_id)?.filter(Boolean)

    const promotionActionsItems = detail?.act_type_apply == TYPE_PRODUCT ? (detail?.promotionActionsItems || []) : [];
    const act_sme_product_ids = promotionActionsItems?.map(_ => _?.sme_product_id)?.filter(Boolean)

    let smeProducts = [];
    const sme_product_ids = [...act_sme_product_ids, ...cond_sme_product_ids]
    if (!!sme_product_ids?.length) {
        const { data } = await client.query({
            query: query_sme_catalog_product_v3,
            variables: {
                where: {
                    id: { _in: sme_product_ids },
                },
            },
            fetchPolicy: "network-only",
        });
        smeProducts = data?.sme_catalog_product || []
    }

    // action áp dụng giảm giá sản phẩm
    if (detail?.act_type_apply == TYPE_PRODUCT) {
        const map_variant = {};
        promotionActionsItems.forEach(item => {
            if (!!item?.sme_product_variant_id) map_variant[item?.sme_product_variant_id] = item // trường hợp bị trùng sme_variant_id?
        })

        _action_items = smeProducts
            .filter(p => act_sme_product_ids.includes(p?.id))
            .map(p => {
                let vrs = (p?.sme_catalog_product_variants || [])
                    ?.filter(v => !!map_variant[v?.id])
                    ?.map(v => {
                        const _price = get_sme_variant_price(v)
                        // ưu tiên lấy theo tiền
                        let _added_amount = map_variant[v?.id]?.discount_price;
                        if (!!map_variant[v?.id]?.discount_percent) _added_amount = Math.floor(_price * map_variant[v?.id]?.discount_percent / 100);
                        let _added_percent = map_variant[v?.id]?.discount_percent;
                        if (!!map_variant[v?.id]?.discount_price) _added_percent = !_price ? 0 : (map_variant[v?.id]?.discount_price > _price ? 100 : Math.floor(map_variant[v?.id]?.discount_price / _price * 100))
                        return {
                            ...v,
                            _disable: false,
                            [added_amount]: _added_amount,
                            [added_percent]: _added_percent,
                            _id: isCopy ? null : map_variant[v?.id]?.id
                        }
                    })
                return {
                    ...p,
                    sme_catalog_product_variants: vrs
                }
            })
    }

    // condition sản phẩm kho
    if (detail?.cond_product_type == TYPE_SME) {
        const map_variant = {};
        promotionConditionsItems.forEach(item => {
            if (!!item?.sme_product_variant_id) map_variant[item?.sme_product_variant_id] = item // trường hợp bị trùng sme_variant_id?
        })

        _condition_sme_items = smeProducts
            .filter(p => cond_sme_product_ids.includes(p?.id))
            .map(p => {
                let vrs = (p?.sme_catalog_product_variants || [])
                    ?.filter(v => !!map_variant[v?.id])
                    ?.map(v => {
                        return {
                            ...v,
                            _disable: false,
                            [min_buy]: map_variant[v?.id]?.min_required_quantity,
                            _id: isCopy ? null : map_variant[v?.id]?.id
                        }
                    })
                return {
                    ...p,
                    sme_catalog_product_variants: vrs
                }
            })
    }

    // condition sản phẩm sàn
    if (detail?.cond_product_type == TYPE_SC) {
        const map_variant = {};
        promotionConditionsItems.forEach(item => {
            if (!!item?.sc_variant_id) map_variant[item?.sc_variant_id] = item
        })
        const { data: _scProducts } = await client.query({
            query: query_scGetSmeProductByListId2,
            variables: { list_product_id: cond_sc_product_ids },
            fetchPolicy: "network-only",
        });
        const scProducts = _scProducts?.scGetSmeProductByListId || []

        _condition_sc_items = scProducts
            .map(p => {
                const productVariants = p?.productVariants
                    ?.filter(v => !!map_variant[v?.id])
                    ?.map(variant => {
                        return {
                            ...variant,
                            _disable: false,
                            [min_buy]: map_variant[variant?.id]?.min_required_quantity,
                            _id: isCopy ? null : map_variant[variant?.id]?.id
                        }
                    })
                return { ...p, productVariants }
            })
    }

    return {
        [action_items]: _action_items,
        [condition_sme_items]: _condition_sme_items,
        [condition_sc_items]: _condition_sc_items
    }
}

export const get_crm_tag_option = (tag) => {
    return {
        value: tag?.id,
        label: tag?.title,
        [customer_tag]: tag?.title,
        id: tag?.id
    }
}

export const get_crm_customer_option = (c) => {
    return {
        ...c,
        [customer_tag]: c?.id,
        value: c?.id
    }
}
