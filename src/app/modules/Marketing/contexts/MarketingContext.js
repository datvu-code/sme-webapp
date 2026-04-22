import { useLazyQuery, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import { groupBy, minBy, sumBy } from "lodash";
import queryString from 'querystring';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from 'react-router-dom';
import * as Yup from "yup";
import op_connector_channels from "../../../../graphql/op_connector_channels";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_mktCheckVariantPriceChanged from "../../../../graphql/query_mktCheckVariantPriceChanged";
import { APPLY_TYPE_FRAME, OPTIONS_FRAME } from "../../FrameImage/FrameImageHelper";
import { queryGetScProductVariants } from "../../Order/OrderUIHelpers";
import { DISCOUNT_BY_PERCENT, DISCOUNT_BY_VALUE, MAX_CAMPAIGN_ITEMS, OPTIONS_TYPE_LIMIT, TYPE_CAMPAIGN, queryGetScProducts } from "../Constants";
import { DISCOUNT, SHOPEE_CAMPAIGN_TYPE, SOURCE_SHOP, TIKTOK_CAMPAIGN_TYPE } from "./marketing-constants";

const MarketingContext = createContext();

export function useMarketingContext() {
    return useContext(MarketingContext);
};

export function MarketingProvider({ children }) {

    const location = useLocation();
    const paramsQuery = queryString.parse(location.search.slice(1, 100000));
    const isFlashSale = ((paramsQuery?.typeCampaign == SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type) && paramsQuery.channel == 'shopee') ||
        ((paramsQuery?.typeCampaign == TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type) && paramsQuery.channel == 'tiktok') ||
        location.pathname?.includes("flashsale/"); // màn sửa, chi tiết flashsale sẽ chứa đoạn này

    const isCreateFlashsaleShopee = (paramsQuery.channel == "shopee" && isFlashSale)
    const [initialValues, setInitialValues] = useState({
        name: '',
        store: '',
        typeDiscount: 2,
        typeItem: 2,
        quantity: isCreateFlashsaleShopee ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0],
        quantity_per_user: OPTIONS_TYPE_LIMIT[0],
        quantity_per_user_number: 1,
        quantity_number: 1,
        discount_percent: null,
        timeValue: isCreateFlashsaleShopee ? [] : [new Date(dayjs().set('hour', 0).set('minute', 0).set('second', 0).toISOString()), new Date(dayjs().set('hour', 23).set('minute', 59).set('second', 59).toISOString())],
        on_create_schedule_frame: false,
        apply_before_minute: 0,
        sme_warehouses: {},
        apply_type: APPLY_TYPE_FRAME[0],
        option: OPTIONS_FRAME[1],
        day: 0,
        hour: 0,
        minute: 0,
        second: 0,
        sync: 2,
        time_before_sync: 1,
    });
    const [campaignItems, setCampaignItems] = useState([]);
    const [validateSchema, setValidateSchema] = useState(null);
    const [discountCodes, setDiscountCodes] = useState([]);
    const [infoStore, setInfoStore] = useState([]);
    const [variantsPriceChanged, setVariantsPriceChanged] = useState([]);

    // [Query Graphql]: Query graphql for marketing actions
    const { data: dataChannel } = useQuery(op_connector_channels, {
        variables: {
            context: 'product'
        },
        fetchPolicy: 'cache-and-network'
    })
    const [getMktCheckVariantPriceChanged, { data: mktCheckVariantPriceChanged }] = useLazyQuery(query_mktCheckVariantPriceChanged)
    useEffect(() => {
        if (mktCheckVariantPriceChanged) {
            setVariantsPriceChanged(mktCheckVariantPriceChanged?.MktCheckVariantPriceChanged ?? [])
        }
    }, [mktCheckVariantPriceChanged])
    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: "cache-and-network",
    });

    // [Query Params]: Build query params marketing    
    const page = useMemo(() => {
        try {
            let _page = Number(paramsQuery.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [paramsQuery.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(paramsQuery.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [paramsQuery.limit]);

    const typeCampaign = useMemo(() => paramsQuery?.typeCampaign, [paramsQuery]);
    const action = useMemo(() => paramsQuery?.action, [paramsQuery])

    const queryVariables = useMemo(() => {
        return {
            page,
            limit,
            typeCampaign,
            action
        }
    }, [page, limit, typeCampaign, action]);

    let channelCampaign = useMemo(() => {
        if (!paramsQuery?.channel) return null;
        let _channel = dataChannel?.op_connector_channels.find(
            (_st) => _st.code == paramsQuery?.channel
        );

        return _channel;
    }, [paramsQuery, dataChannel]);

    const storeOptions = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(store => ({ channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code) }));
        let _optionsChannel = channelsActive?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channelParams = paramsQuery?.channel ? paramsQuery?.channel?.split(',') : null
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
            if (!channelParams) {
                return {
                    label: _store.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value,
                    status: _store.status
                }
            }
            if (channelParams?.includes(_store?.connector_channel_code)) {
                return {
                    label: _store.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value,
                    status: _store.status
                }
            }
            return []
        })
        return __optionsStores;
    }, [paramsQuery.channel, dataStore]);

    // [Schema]: Build schema validate marketing
    const schemaRoot = useRef({
        name: Yup.string().required('Vui lòng nhập tên CTKM')
            .max(150, 'Tên chương trình khuyến mãi sàn tối đa 150 ký tự.'),
        store: Yup.string().required('Vui lòng chọn gian hàng'),
        timeValue: Yup.array().required('Vui lòng nhập thời gian').nullable(),
        time_before_sync: Yup.number().when("sync", {
            is: 2,
            then: Yup.number().min(1, 'Vui lòng nhập từ 1 đến 72 giờ.')
                .max(72, 'Vui lòng nhập từ 1 đến 72 giờ.'),
            otherwise: Yup.number().nullable(),
        }),
        discount_percent: Yup.number()
            .nullable()
            .min(1, 'Giảm giá phải lớn hơn 0%')
            .max(99, 'Giảm giá phải nhỏ hơn 100%'),
        discount_value: Yup.number()
            .nullable()
            .min(1, 'Giảm giá phải lớn hơn 0đ')
            .max(120000000, 'Giảm giá phải nhỏ hơn 120.000.000đ'),
        quantity_number: Yup.number('Vui lòng nhập giới hạn mua')
            .required('Vui lòng nhập giới hạn mua')
            .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0'),
        quantity_per_user_number: Yup.number('Vui lòng nhập giới hạn mua')
            .required('Vui lòng nhập giới hạn mua')
            .min(1, 'Vui lòng cài đặt giới hạn mua hàng lớn hơn 0')
    })


    useEffect(() => {
        if (infoStore) {
            getMktCheckVariantPriceChanged({
                variables: {
                    store_id: infoStore.id,
                    connector_channel_code: infoStore.channel,
                    current_time: String(Math.floor(Date.now() / 1000)),
                    list_variant: campaignItems?.flatMap(item => item?.productVariants?.map(variant => ({ sc_variant_id: variant?.id, price: variant?.price })))
                },
            })
        }
    }, [campaignItems, infoStore])

    useMemo(() => {
        let schema = { ...schemaRoot.current };

        (campaignItems || []).forEach(product => {
            const channel_code = product?.connector_channel_code
            const isShopee = channel_code == "shopee"
            // const caseFlashsaleShopee = (isFlashSale || isCreateFlashsaleShopee) && isShopee// logic riêng cho flashsale shopee
            if (product?.itemType == 'product') {
                const sumSellableStock = sumBy(product?.productVariants || [], 'sellable_stock');
                const minPriceVariant = minBy(product?.productVariants || [], 'price')?.price;

                schema[`campaign-${product?.id}-discount-percent`] = Yup.number('Vui lòng nhập phần trăm giảm giá')
                    .nullable()
                    .required('Vui lòng nhập phần trăm giảm giá')
                    .min(1, 'Giảm giá phải lớn hơn 0%')
                    .max(99, 'Giảm giá phải nhỏ hơn 100%')
                schema[`campaign-${product?.id}-discount-value`] = Yup.number('Vui lòng nhập giá trị giảm giá')
                    .nullable()
                    .required('Vui lòng nhập giá trị giảm giá')
                    .min(1, 'Giảm giá phải lớn hơn 0đ')
                    .max(+minPriceVariant - 1, 'Giảm giá phải nhỏ hơn giá bán')
                schema[`campaign-${product?.id}-quantity_per_user_number`] = Yup.number('Vui lòng nhập giới hạn mua')
                    .nullable()
                    .required('Vui lòng nhập giới hạn mua')
                    .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0')
                    .max(+sumSellableStock, 'Vui lòng nhập giới hạn mua nhỏ hơn tồn kho')
                schema[`campaign-${product?.id}-purchase_limit_number`] = Yup.number('Vui lòng nhập số lượng sản phẩm')
                    .nullable()
                    .required('Vui lòng nhập số lượng sản phẩm')
                    .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                    .max(+sumSellableStock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                schema[`campaign-${product?.id}-promotion_price`] = Yup.number('Vui lòng cài đặt giá sau giảm ')
                    .nullable()
                    .required('Vui lòng cài đặt giá sau giảm ')
                    .min(1, 'Vui lòng cài đặt giá sau giảm sản phẩm lớn hơn 0')
                    .max(+minPriceVariant - 1, 'Vui lòng cài đặt giá sau giảm sản phẩm nhỏ hơn giá bán')
            }

            if (isShopee) {
                schema[`campaign-${product?.id}-quantity_per_user_number`] = Yup.number('Vui lòng nhập giới hạn mua')
                    .nullable()
                    .required('Vui lòng nhập giới hạn mua')
                    .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0')
                    .max(10000, 'Vui lòng nhập giới hạn mua nhỏ hơn 10000')
            }

            if (product?.itemType == 'variant') {
                (product?.productVariants || []).forEach(variant => {
                    schema[`campaign-${product?.id}-${variant?.id}-discount-percent`] = Yup.number('Vui lòng nhập phần trăm giảm giá')
                        .nullable()
                        .required('Vui lòng nhập phần trăm giảm giá')
                        .min(1, 'Giảm giá phải lớn hơn 0%')
                        .max(99, 'Giảm giá phải nhỏ hơn 100%')
                        .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                            if (!isActive) {
                                return Yup.number().notRequired()
                            }
                        })
                    schema[`campaign-${product?.id}-${variant?.id}-discount-value`] = Yup.number('Vui lòng nhập giá trị giảm giá')
                        .nullable()
                        .required('Vui lòng nhập giá trị giảm giá')
                        .min(1, 'Giảm giá phải lớn hơn 0đ')
                        .max(+variant.price - 1, 'Giảm giá phải nhỏ hơn giá bán')
                        .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                            if (!isActive) {
                                return Yup.number().notRequired()
                            }
                        })
                    if (!isShopee)
                        schema[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = Yup.number('Vui lòng số lượng sản phẩm')
                            .nullable()
                            .required('Vui lòng số lượng sản phẩm')
                            .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                            .max(+variant.sellable_stock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                            .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                                if (!isActive) {
                                    return Yup.number().notRequired()
                                }
                            })
                    schema[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = Yup.number('Vui lòng nhập số lượng sản phẩm')
                        .nullable()
                        .required('Vui lòng nhập số lượng sản phẩm')
                        .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                        .max(+variant.sellable_stock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                        .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                            if (!isActive) {
                                return Yup.number().notRequired()
                            }
                        })
                    schema[`campaign-${product?.id}-${variant?.id}-promotion_price`] = Yup.number('Vui lòng cài đặt giá sau giảm ')
                        .nullable()
                        .required('Vui lòng cài đặt giá sau giảm ')
                        .min(1, 'Vui lòng cài đặt giá sau giảm sản phẩm lớn hơn 0')
                        .max(+variant.price - 1, 'Vui lòng cài đặt giá sau giảm sản phẩm nhỏ hơn giá bán')
                        .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                            if (!isActive) {
                                return Yup.number().notRequired()
                            }
                        })
                })
            }

        });

        // (discountCodes || []).forEach(bundle => {
        //     const key1 = `discount_code_percent_${bundle}`;
        //     const key2 = `discount_code_max_value_${bundle}`;
        //     const key3 = `discount_code_value_by_seller_${bundle}`;

        //     schema[key1] = Yup.number('Vui lòng nhập phần trăm giảm giá')
        //         .nullable()
        //         .required('Vui lòng nhập phần trăm giảm giá')
        //         .min(1, 'Giá giảm phải lớn hơn 0%')
        //         .max(100, 'Giá giảm phải nhỏ hơn 100%')
        //     schema[key3] = Yup.number('Vui lòng nhập phần trăm người bán tài trợ')
        //         .nullable()
        //         .required('Vui lòng nhập phần trăm người bán tài trợ')
        //         .min(1, 'Tài trợ phải lớn hơn 0%')
        //         .max(100, 'Tài trợ phải nhỏ hơn 100%')
        //     schema[key2] = Yup.number('Vui lòng nhập giảm giá tối đa')
        //         .nullable()
        //         .required('Vui lòng nhập giảm giá tối đa')
        //         .min(1000, 'Giảm giá tối đa phải lớn hơn 1000đ')
        //         .max(120000000, 'Giảm giá tối đa phải nhỏ hơn 120.000.000đ')
        // });

        setValidateSchema(Yup.object().shape(schema));
    }, [campaignItems, schemaRoot, discountCodes]);

    const addCampaignItemsManual = async ({ infoCampaignItems, type, from, channel_code }) => {
        let newItems = [];
        const [scProductVariantIds, scProductIds] = [
            infoCampaignItems?.map(item => item?.sc_variant_id)?.filter(item => Boolean(item)),
            infoCampaignItems?.map(item => item?.sc_product_id)?.filter(item => Boolean(item)),
        ];
        if (type == 'product' || from == 'modal' || from == 'template') {
            const scProducts = await queryGetScProducts(scProductIds);

            newItems = scProducts?.map(product => {
                return {
                    ...product,
                    itemType: type,
                    sync_status: 1,
                    productVariants: product?.productVariants?.map(variant => ({
                        ...variant,
                        sync_status: 1
                    })),
                    connector_channel_code: channel_code
                }
            })
        }

        if (type == 'variant' && from != 'template') {
            let variantItems;
            const scProductVariants = await queryGetScProductVariants(scProductVariantIds);

            variantItems = scProductVariants

            const groupedVariantsByProduct = groupBy(variantItems, 'sc_product_id');

            newItems = Object.keys(groupedVariantsByProduct)?.flatMap(key => {
                const product = groupedVariantsByProduct[key]?.[0]?.product;

                return {
                    ...product,
                    itemType: type,
                    sync_status: 1,
                    productVariants: groupedVariantsByProduct[key]?.map(variant => ({
                        ...variant,
                        sync_status: 1
                    })),
                    connector_channel_code: channel_code
                }
            });
        }

        setCampaignItems(prev => prev.concat(newItems)?.slice(0, MAX_CAMPAIGN_ITEMS));
    }

    const buildStateFromCampaignItems = async ({ type, infoCampaign = null, from = "single", isCopy = false }) => {
        let newItems = [];
        let formValues = {};
        const _isFlashSale = isFlashSale//infoCampaign?.type == 2 || infoCampaign?.campaign_type == 2; // ctrình lẻ/ ctrình hàng loạt
        const isShopeeFlashSale = _isFlashSale && infoCampaign?.connector_channel_code == "shopee";
        const caseShopee = isShopeeFlashSale || isCreateFlashsaleShopee;
        const caseDiscountShopee = Object.values(SHOPEE_CAMPAIGN_TYPE).find(c => {
            return c._type == DISCOUNT && (from == "single" ? (infoCampaign?.type == c.type) : (infoCampaign?.campaign_type == c?.type))
        })

        const scProductIds = infoCampaign?.campaignItem
            ?.map(item => item?.sc_product_id)
            ?.filter(item => Boolean(item));
        const scProductIdsUniq = [...new Set(scProductIds)];

        const scProducts = await queryGetScProducts(scProductIdsUniq);

        newItems = scProducts?.map(product => {
            const campaignItem = infoCampaign?.campaignItem?.find(item => item?.sc_product_id == product?.id);
            const { id, sync_error_message, sync_status, is_enable } = campaignItem || {};

            return {
                campaign_item_id: id,
                sync_error_message,
                sync_status,
                itemType: type,
                ...product,
                productVariants: product?.productVariants?.map(variant => {
                    const campaignVariantItem = infoCampaign?.campaignItem?.find(item => item?.sc_variant_id == variant?.id);
                    return {
                        ...variant,
                        is_enable: campaignVariantItem?.is_enable,
                        ...(type == 'variant' ? {
                            campaign_item_id: campaignVariantItem?.id,
                            sync_error_message: campaignVariantItem?.sync_error_message,
                            sync_status: campaignVariantItem?.sync_status || 1,
                        } : {})
                    }
                })
            }
        });

        if (infoCampaign) {
            const day = Math.floor(infoCampaign?.campaignScheduleFrame?.apply_before_second / (3600 * 24))
            const hour = Math.floor(infoCampaign?.campaignScheduleFrame?.apply_before_second % (3600 * 24) / 3600)
            const minute = Math.floor(infoCampaign?.campaignScheduleFrame?.apply_before_second % 3600 / 60)
            const second = Math.floor(infoCampaign?.campaignScheduleFrame?.apply_before_second % 60)
            const timeslot_ids = from != "template" ? [] : infoCampaign?.timeslot_ids?.split(",");
            const list_range_time = from != "template" ? [] : (infoCampaign?.list_range_time || [])?.map((rt, idx) => ({
                start_time: rt?.start_time,
                end_time: rt?.end_time,
                ...(caseShopee ? { timeslot_id: timeslot_ids[idx] } : {})
            }))
            const typeDiscount = infoCampaign?.discount_type == DISCOUNT_BY_VALUE ? DISCOUNT_BY_VALUE : DISCOUNT_BY_PERCENT
            formValues = {
                ...formValues,
                id: infoCampaign?.id,
                name: (isCopy ? "Sao chép " : "") + (infoCampaign?.name?.trim() || "--"),
                status: infoCampaign?.status,
                store: infoCampaign?.store_id,
                channel: infoCampaign?.connector_channel_code,
                type: from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type, // TYPE_CAMPAIGN[from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type], // type = LAZADA_SPECIAL_TYPE là chương trình mặc định của lazada (hay gì gì đó không rõ nữa) ncl case này đặc biệt nên trong code đang check riêng
                typeDiscount: typeDiscount,
                typeItem: infoCampaign?.item_type || 2,
                source: infoCampaign?.source || SOURCE_SHOP,
                timeValue: isShopeeFlashSale
                    ? (isCopy ? [] : (from == "template" ? list_range_time : [{ start_time: infoCampaign?.start_time, end_time: infoCampaign?.end_time, timeslot_id: infoCampaign?.timeslot_id }]))
                    : [new Date(infoCampaign?.start_time * 1000), new Date(infoCampaign?.end_time * 1000)],
                on_create_schedule_frame: !!infoCampaign?.on_create_schedule_frame,
                on_create_reserve_ticket: !!infoCampaign?.on_create_reserve_ticket,
                apply_type: APPLY_TYPE_FRAME?.find(type => type?.value == infoCampaign?.campaignScheduleFrame?.apply_type) || APPLY_TYPE_FRAME[0],
                option: OPTIONS_FRAME?.find(op => op?.value == infoCampaign?.campaignScheduleFrame?.option) || OPTIONS_FRAME[1],
                frame: infoCampaign?.frameInfo || null,
                day: day ? { value: day, label: day < 10 ? `0${day}` : day } : null,
                hour: hour ? { value: hour, label: hour < 10 ? `0${hour}` : hour } : null,
                minute: minute ? { value: minute, label: minute < 10 ? `0${minute}` : minute } : null,
                second: second ? { value: second, label: second < 10 ? `0${second}` : second } : null,
                time_before_sync: infoCampaign?.time_before_sync ?? 0,
                sync: !infoCampaign?.time_before_sync ? 1 : 2,
                ...(caseShopee ? { quantity: OPTIONS_TYPE_LIMIT[1] } : {}) // trường hợp sửa/ chi tiết ctrinh flash sale shopee
            }
            setInfoStore({
                id: infoCampaign?.store_id,
                channel: infoCampaign?.connector_channel_code,
            });
            newItems.forEach(product => {
                if (type == 'product') {
                    const campaignItem = infoCampaign?.campaignItem?.find(item => item?.sc_product_id == product?.id);
                    const dataSource = [SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type) ? campaignItem?.mktItemFlashSale : campaignItem?.mktItemDiscount;
                    const minPriceVariant = minBy(product?.productVariants || [], 'price')?.price;

                    if (typeDiscount == DISCOUNT_BY_PERCENT) {
                        // update logic ngày 10/4: bug: khi thay đổi giá sản phẩm => giá sau giảm phải được tính lại theo discount_percent, theo logic cũ là check nếu tồn tại discount_percent thì tính promotion_price, và tồn tại promotion_price thì tính discount_percent => sai
                        // => bắt buộc rơi vào condition này thì phải có discount_percent
                        if (!!dataSource?.discount_percent) {
                            // nếu có giá trị discount_percent
                            formValues[`campaign-${product?.id}-discount-value`] = minPriceVariant * dataSource?.discount_percent / 100
                            formValues[`campaign-${product?.id}-discount-percent`] = dataSource?.discount_percent
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant * (1 - dataSource?.discount_percent / 100)
                        }
                        else {
                            // nếu không có discount_percent
                            formValues[`campaign-${product?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant
                        }
                    }
                    else if (typeDiscount == DISCOUNT_BY_VALUE) {
                        if (!!dataSource?.promotion_price) {
                            // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                            formValues[`campaign-${product?.id}-discount-value`] = (minPriceVariant - dataSource?.promotion_price)
                            formValues[`campaign-${product?.id}-discount-percent`] = (minPriceVariant - dataSource?.promotion_price) / minPriceVariant * 100
                            formValues[`campaign-${product?.id}-promotion_price`] = dataSource?.promotion_price
                        }
                        else {
                            // nếu không có promotion_price
                            formValues[`campaign-${product?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant
                        }
                    }
                    // if (!!dataSource?.promotion_price) {
                    //     // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                    //     formValues[`campaign-${product?.id}-discount-value`] = (minPriceVariant - dataSource?.promotion_price)
                    //     formValues[`campaign-${product?.id}-discount-percent`] = (minPriceVariant - dataSource?.promotion_price) / minPriceVariant * 100
                    //     formValues[`campaign-${product?.id}-promotion_price`] = dataSource?.promotion_price
                    // }
                    // else {
                    //     // nếu không tồn tại promotion_price thì check đến discount_percent
                    //     if (!!dataSource?.discount_percent) {
                    //         // nếu có giá trị discount_percent
                    //         formValues[`campaign-${product?.id}-discount-value`] = minPriceVariant * dataSource?.discount_percent / 100
                    //         formValues[`campaign-${product?.id}-discount-percent`] = dataSource?.discount_percent
                    //         formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant * (1 - dataSource?.discount_percent / 100)
                    //     }
                    //     else {
                    //         // nếu không có discount_percent
                    //         formValues[`campaign-${product?.id}-discount-value`] = ''
                    //         formValues[`campaign-${product?.id}-discount-percent`] = ''
                    //         formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant
                    //     }
                    // }
                    formValues[`campaign-${product?.id}-purchase_limit`] = (dataSource?.promotion_stock || caseShopee) ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                    formValues[`campaign-${product?.id}-quantity_per_user`] = dataSource?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                    formValues[`campaign-${product?.id}-purchase_limit_number`] = dataSource?.promotion_stock || 1
                    formValues[`campaign-${product?.id}-quantity_per_user_number`] = dataSource?.purchase_limit || 1
                }

                if (type == 'variant') {
                    (product?.productVariants || []).forEach((variant, idx) => {
                        const campaignItem = infoCampaign?.campaignItem?.find(item => item?.sc_variant_id == variant?.id);
                        const dataSource = [SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type) == 1 ? campaignItem?.mktItemFlashSale : campaignItem?.mktItemDiscount;

                        if (!campaignItem) {
                            formValues[`campaign-${product?.id}-${variant?.id}-active`] = false
                            formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = ''
                            formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = caseShopee ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                            formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = 1
                            formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                            formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = 1

                            if (caseShopee || caseDiscountShopee) {
                                formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                formValues[`campaign-${product?.id}-quantity_per_user_number`] = 1
                            }
                            return;
                        }
                        if (variant?.is_enable != null)
                            formValues[`campaign-${product?.id}-${variant?.id}-active`] = variant?.is_enable != 2 //caseShopee ? (variant?.is_enable != 2) : (variant?.sellable_stock > 0 ? true : false);
                        else formValues[`campaign-${product?.id}-${variant?.id}-active`] = caseShopee ? (variant?.is_enable != 2) : (variant?.sellable_stock > 0 ? true : false); //data cũ
                        if (typeDiscount == DISCOUNT_BY_PERCENT) {
                            // update logic ngày 10/4: bug: khi thay đổi giá sản phẩm => giá sau giảm phải được tính lại theo discount_percent, theo logic cũ là check nếu tồn tại discount_percent thì tính promotion_price, và tồn tại promotion_price thì tính discount_percent => sai
                            // => bắt buộc rơi vào condition này thì phải có discount_percent
                            if (!!dataSource?.discount_percent) {
                                // nếu có giá trị discount_percent
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price * dataSource?.discount_percent / 100
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = dataSource?.discount_percent
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price * (1 - dataSource?.discount_percent / 100)
                            }
                            else {
                                // nếu không có discount_percent
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price
                            }
                        }
                        else if (typeDiscount == DISCOUNT_BY_VALUE) {
                            if (!!dataSource?.promotion_price) {
                                // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price - dataSource?.promotion_price
                                const _ = (variant?.price - dataSource?.promotion_price) / variant?.price * 100
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = _ < 1 ? 1 : ((_ > 99) ? 99 : _)
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = dataSource?.promotion_price
                            }
                            else {
                                // nếu không có promotion_price
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price
                            }
                        }
                        // if (!!dataSource?.promotion_price) {
                        //     // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                        //     formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price - dataSource?.promotion_price
                        //     const _ = (variant?.price - dataSource?.promotion_price) / variant?.price * 100
                        //     formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = _ < 1 ? 1 : ((_ > 99) ? 99 : _)
                        //     formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = dataSource?.promotion_price
                        // }
                        // else {
                        //     // nếu không tồn tại promotion_price thì check đến discount_percent
                        //     if (!!dataSource?.discount_percent) {
                        //         // nếu có giá trị discount_percent
                        //         formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price * dataSource?.discount_percent / 100
                        //         formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = dataSource?.discount_percent
                        //         formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price * (1 - dataSource?.discount_percent / 100)
                        //     }
                        //     else {
                        //         // nếu không có discount_percent
                        //         formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                        //         formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                        //         formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price
                        //     }
                        // }

                        formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = (dataSource?.promotion_stock || caseShopee) ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                        formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = dataSource?.promotion_stock || 1
                        formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = dataSource?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                        formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = dataSource?.purchase_limit || 1

                        if (caseShopee) {
                            formValues[`campaign-${product?.id}-quantity_per_user`] = dataSource?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                            formValues[`campaign-${product?.id}-quantity_per_user_number`] = dataSource?.purchase_limit || 1
                        }

                        if (caseDiscountShopee) {
                            formValues[`campaign-${product?.id}-quantity_per_user`] = dataSource?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                            if (idx == 0)
                                formValues[`campaign-${product?.id}-quantity_per_user_number`] = dataSource?.purchase_limit || 1 // lấy data của thằng đầu tiên
                        }

                    })
                }
            });

            let _discountCode = []
            infoCampaign?.voucherCondition?.forEach((rule, idx) => {
                const key1 = `discount_code_percent_${rule?.id}`;
                const key2 = `discount_code_max_value_${rule?.id}`;
                const key3 = `discount_code_value_by_seller_${rule?.id}`;

                formValues[key1] = rule?.discount_percent;
                formValues[key2] = rule?.max_discount_amount;
                formValues[key3] = rule?.seller_support_percent

                _discountCode.push(rule?.id)
            })

            setDiscountCodes(_discountCode)
            setInitialValues(prev => ({ ...prev, ...formValues }));
        }
        setCampaignItems(newItems?.slice(0, MAX_CAMPAIGN_ITEMS));
    };

    const values = useMemo(() => {
        return {
            initialValues, validateSchema, setInitialValues, queryVariables, storeOptions, addCampaignItemsManual,
            buildStateFromCampaignItems, campaignItems, channelCampaign, paramsQuery, setCampaignItems, isCreateFlashsaleShopee, isFlashSale,
            discountCodes, setDiscountCodes, variantsPriceChanged, setInfoStore
        }
    }, [initialValues, validateSchema, queryVariables, buildStateFromCampaignItems, campaignItems, channelCampaign, paramsQuery, addCampaignItemsManual, isCreateFlashsaleShopee, isFlashSale, discountCodes, variantsPriceChanged]);

    return (
        <MarketingContext.Provider value={values}>
            {children}
        </MarketingContext.Provider>
    )
}