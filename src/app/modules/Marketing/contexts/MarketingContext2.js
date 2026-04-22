import { useLazyQuery, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import { groupBy, minBy } from "lodash";
import queryString from 'querystring';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from 'react-router-dom';
import * as Yup from "yup";
import op_connector_channels from "../../../../graphql/op_connector_channels";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { queryGetScProductVariants } from "../../Order/OrderUIHelpers";
import { DISCOUNT_BY_PERCENT, DISCOUNT_BY_VALUE, MAX_CAMPAIGN_ITEMS, OPTIONS_TYPE_LIMIT, queryGetScProducts } from "../Constants";
import { SHOPEE_CAMPAIGN_TYPE, SOURCE_SHOP, TIKTOK_CAMPAIGN_TYPE } from "./marketing-constants";
import query_scGetLogisticChannelByChannel from "../../../../graphql/query_scGetLogisticChannelByChannel";
import query_mktCheckVariantPriceChanged from "../../../../graphql/query_mktCheckVariantPriceChanged";

const MarketingContext2 = createContext();

export function useMarketingContext2() {
    return useContext(MarketingContext2);
};

export function MarketingProvider2({ children }) {
    const location = useLocation();
    const paramsQuery = queryString.parse(location.search.slice(1, 100000));
    const [bundleDealRule, setBundleDealRule] = useState([])
    const [ruleType, setRuleType] = useState(2)
    const [initialValues, setInitialValues] = useState({
        name: '',
        store: '',
        typeDiscount: DISCOUNT_BY_PERCENT,
        typeItem: ((+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type || (+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type || (+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type) ? 1 : 2,
        quantity: OPTIONS_TYPE_LIMIT[0],
        quantity_per_user: OPTIONS_TYPE_LIMIT[0],
        quantity_per_user_number: 1,
        quantity_number: 1,
        discount_percent: null,
        timeValue: [new Date(dayjs().set('hour', 0).set('minute', 0).set('second', 0).toISOString()), new Date(dayjs().set('hour', 23).set('minute', 59).set('second', 59).toISOString())],
        apply_before_minute: 0,
        sme_warehouses: {},
        purchase_limit: null,
    });
    const [campaignItems, setCampaignItems] = useState([]);
    const [campaignSubItems, setCampaignSubItems] = useState([]);
    const [validateSchema, setValidateSchema] = useState(null);
    const [infoStore, setInfoStore] = useState([]);
    const [variantsPriceChanged, setVariantsPriceChanged] = useState([]);

    const { data: dataChannel } = useQuery(op_connector_channels, {
        variables: {
            context: 'product'
        },
        fetchPolicy: 'cache-and-network'
    })
    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: "cache-and-network",
    });
    const [getMktCheckVariantPriceChanged, { data: mktCheckVariantPriceChanged }] = useLazyQuery(query_mktCheckVariantPriceChanged)
    useEffect(() => {
        if (mktCheckVariantPriceChanged) {
            setVariantsPriceChanged(mktCheckVariantPriceChanged?.MktCheckVariantPriceChanged ?? [])
        }
    }, [mktCheckVariantPriceChanged])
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

    const channelCampaign = useMemo(() => {
        if (!paramsQuery?.channel) return null;
        let _channel = dataChannel?.op_connector_channels.find(
            (_st) => _st.code == paramsQuery?.channel
        );

        return _channel;
    }, [paramsQuery, dataChannel]);
    const _TYPE_DISCOUNT_BULK_DEAL = ((+initialValues?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type) || ((+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type)
    const _TYPE_DISCOUNT_PROMOTION_COMBO = ((+initialValues?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type) || ((+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type)

    const [getLogisticByChannel, { data: dataLogisticChannel }] = useLazyQuery(query_scGetLogisticChannelByChannel)

    useEffect(() => {
        if (!!initialValues?.channel && !!initialValues?.store && (initialValues?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO)) {
            getLogisticByChannel({
                variables: {
                    connector_channel_code: initialValues?.channel,
                    store_id: initialValues?.store
                }
            })
        }
    }, [initialValues, _TYPE_DISCOUNT_BULK_DEAL, _TYPE_DISCOUNT_PROMOTION_COMBO])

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

    const logisticsChannel = useMemo(() => {
        if (!dataLogisticChannel?.scGetLogisticChannel?.logistics) return []

        return dataLogisticChannel?.scGetLogisticChannel?.logistics?.map(lg => ({
            ...lg,
            value: lg?.ref_channel_id,
            label: lg?.channel_name
        }));
    }, [dataLogisticChannel]);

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
        timeValue: Yup.array().required('Vui lòng nhập thời gian').nullable()
            .test(
                "first-item-validation",
                "Thời gian bắt đầu phải lớn hơn thời gian hiện tại",
                (value) => new Date(value?.[0]).getTime() > Date.now() // Check first item
            ).test(
                "range-time-validation",
                "Thời gian của chương trình không được quá 180 ngày",
                (value) => new Date(value?.[1]).getTime() - new Date(value?.[0]).getTime() < 15552000000 // 180 ngày
            ),
        purchase_limit: Yup.number().nullable()
            .when(`quantity`, (quantity, schema) => {
                if (quantity?.value == 2) {
                    return Yup.number().nullable().required('Vui lòng nhập giới hạn mua').min(1, 'Giới hạn phải lớn hơn 0').max(999999999, 'Giới hạn phải nhỏ hơn 999.999.999')
                }
            }),
        discount_percent: Yup.number()
            .nullable()
            .min(1, 'Giảm giá phải lớn hơn 0%')
            .max(99, 'Giảm giá phải nhỏ hơn 100%'),
        // discount_value: Yup.number()
        //     .nullable()
        //     .min(1, 'Giảm giá phải lớn hơn 0đ')
        //     .max(120000000, 'Giảm giá phải nhỏ hơn 120.000.000đ'),
        // quantity_number: Yup.number('Vui lòng nhập giới hạn mua')
        //     .required('Vui lòng nhập giới hạn mua')
        //     .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0'),
        // quantity_per_user_number: Yup.number('Vui lòng nhập giới hạn mua')
        //     .required('Vui lòng nhập giới hạn mua')
        //     .min(1, 'Vui lòng cài đặt giới hạn mua hàng lớn hơn 0')
    })

    useEffect(() => {
        let schema = { ...schemaRoot.current };

        if (!_TYPE_DISCOUNT_BULK_DEAL && !_TYPE_DISCOUNT_PROMOTION_COMBO) {
            (campaignItems || []).forEach(product => {
                // const channel_code = product?.connector_channel_code
                // const isShopee = channel_code == "shopee"

                if (product?.itemType == 'product') {
                    // const sumSellableStock = sumBy(product?.productVariants || [], 'sellable_stock');
                    const minPriceVariant = minBy(product?.productVariants || [], 'price')?.price;

                    schema[`campaign-${product?.id}-discount-percent`] = Yup.number('Vui lòng nhập phần trăm giảm giá')
                        .nullable()
                        .required('Vui lòng nhập phần trăm giảm giá')
                        .min(1, 'Giảm giá phải lớn hơn 0%')
                        .max(99, 'Giảm giá phải nhỏ hơn 100%')
                    // schema[`campaign-${product?.id}-discount-value`] = Yup.number('Vui lòng nhập giá trị giảm giá')
                    //     .nullable()
                    //     .required('Vui lòng nhập giá trị giảm giá')
                    //     .min(1, 'Giảm giá phải lớn hơn 0đ')
                    //     .max(+minPriceVariant - 1, 'Giảm giá phải nhỏ hơn giá bán')
                    // schema[`campaign-${product?.id}-quantity_per_user_number`] = Yup.number('Vui lòng nhập giới hạn mua')
                    //     .nullable()
                    //     .required('Vui lòng nhập giới hạn mua')
                    //     .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0')
                    //     .max(+sumSellableStock, 'Vui lòng nhập giới hạn mua nhỏ hơn tồn kho')
                    // schema[`campaign-${product?.id}-purchase_limit_number`] = Yup.number('Vui lòng nhập số lượng sản phẩm')
                    //     .nullable()
                    //     .required('Vui lòng nhập số lượng sản phẩm')
                    //     .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                    //     .max(+sumSellableStock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                    schema[`campaign-${product?.id}-promotion_price`] = Yup.number('Vui lòng cài đặt giá sau giảm ')
                        .nullable()
                        .required('Vui lòng cài đặt giá sau giảm ')
                        .min(1, 'Vui lòng cài đặt giá sau giảm sản phẩm lớn hơn 0')
                        .max(+minPriceVariant - 1, 'Vui lòng cài đặt giá sau giảm sản phẩm nhỏ hơn giá bán')
                }

                // if (isShopee) {
                //     schema[`campaign-${product?.id}-quantity_per_user_number`] = Yup.number('Vui lòng nhập giới hạn mua')
                //         .nullable()
                //         .required('Vui lòng nhập giới hạn mua')
                //         .min(1, 'Vui lòng cài đặt giới hạn mua lớn hơn 0')
                //         .max(10000, 'Vui lòng nhập giới hạn mua nhỏ hơn 10000')
                // }

                if (product?.itemType == 'variant') {
                    (product?.productVariants || []).forEach(variant => {
                        schema[`campaign-${product?.id}-${variant?.id}-discount-percent`] = Yup.number('Vui lòng nhập phần trăm giảm giá')
                            .nullable()
                            .required('Vui lòng nhập phần trăm giảm giá')
                            .min(1, 'Giảm giá phải lớn hơn 0%')
                            .max(99, 'Giảm giá phải nhỏ hơn 100%')
                        // .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                        //     if (!isActive) {
                        //         return Yup.number().notRequired()
                        //     }
                        // })
                        // schema[`campaign-${product?.id}-${variant?.id}-discount-value`] = Yup.number('Vui lòng nhập giá trị giảm giá')
                        //     .nullable()
                        //     .required('Vui lòng nhập giá trị giảm giá')
                        //     .min(1, 'Giảm giá phải lớn hơn 0đ')
                        //     .max(+variant.price - 1, 'Giảm giá phải nhỏ hơn giá bán')
                        //     .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                        //         if (!isActive) {
                        //             return Yup.number().notRequired()
                        //         }
                        //     })
                        // if (!isShopee)
                        //     schema[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = Yup.number('Vui lòng số lượng sản phẩm')
                        //         .nullable()
                        //         .required('Vui lòng số lượng sản phẩm')
                        //         .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                        //         .max(+variant.sellable_stock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                        //         .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                        //             if (!isActive) {
                        //                 return Yup.number().notRequired()
                        //             }
                        //         })
                        // schema[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = Yup.number('Vui lòng nhập số lượng sản phẩm')
                        //     .nullable()
                        //     .required('Vui lòng nhập số lượng sản phẩm')
                        //     .min(1, 'Vui lòng cài đặt số lượng sản phẩm lớn hơn 0')
                        //     .max(+variant.sellable_stock, 'Vui lòng nhập số lượng sản phẩm nhỏ hơn tồn kho')
                        //     .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                        //         if (!isActive) {
                        //             return Yup.number().notRequired()
                        //         }
                        //     })
                        schema[`campaign-${product?.id}-${variant?.id}-promotion_price`] = Yup.number('Vui lòng cài đặt giá sau giảm ')
                            .nullable()
                            .required('Vui lòng cài đặt giá sau giảm ')
                            .min(1, 'Vui lòng cài đặt giá sau giảm sản phẩm lớn hơn 0')
                            .max(+variant.price - 1, 'Vui lòng cài đặt giá sau giảm sản phẩm nhỏ hơn giá bán')
                        // .when(`campaign-${product?.id}-${variant?.id}-active`, (isActive, schema) => {
                        //     if (!isActive) {
                        //         return Yup.number().notRequired()
                        //     }
                        // })
                    })
                }

            });
        }

        (bundleDealRule || []).forEach(bundle => {
            schema[`bundle_rule_${bundle}`] = Yup.number('Vui lòng nhập số lượng')
                .nullable()
                .required('Vui lòng nhập số lượng')
                .min(1, 'Số lượng phải lớn hơn 0')
                .max(999999999, 'Số lượng phải nhỏ hơn 999.999.999')
            if (ruleType == 2)
                schema[`bundle_rule_${bundle}_value`] = Yup.number('Vui lòng nhập phần trăm giảm giá')
                    .nullable()
                    .required('Vui lòng nhập phần trăm giảm giá')
                    .min(1, 'Giảm giá phải lớn hơn 0%')
                    .max(99, 'Giảm giá phải nhỏ hơn 100%')
            else schema[`bundle_rule_${bundle}_value`] = Yup.number('Vui lòng nhập giảm giá')
                .nullable()
                .required('Vui lòng nhập giảm giá')
                .min(1000, 'Giảm giá phải lớn hơn 1000đ')
                .max(120000000, 'Giảm giá phải nhỏ hơn 120.000.000đ')
        });

        setValidateSchema(Yup.object().shape(schema));
    }, [campaignItems, schemaRoot, _TYPE_DISCOUNT_BULK_DEAL, _TYPE_DISCOUNT_PROMOTION_COMBO, bundleDealRule, ruleType]);

    const addCampaignItemsManual = async ({ infoCampaignItems, type, from, channel_code }) => {
        let newItems = [];
        const [scProductVariantIds, scProductIds] = [
            infoCampaignItems?.map(item => item?.sc_variant_id)?.filter(item => Boolean(item)),
            infoCampaignItems?.map(item => item?.sc_product_id)?.filter(item => Boolean(item)),
        ];

        if (type == 'product' || from == 'modal') {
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

        if (type == 'variant') {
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
        let newSubItems = [];
        let formValues = {};
        let bundleRule = []
        const scProductIds = infoCampaign?.campaignItem
            ?.map(item => item?.sc_product_id)
            ?.filter(item => Boolean(item));
        const scSubProductIds = infoCampaign?.campaignSubItem
            ?.map(item => item?.sc_product_id)
            ?.filter(item => Boolean(item));

        const scProductIdsUniq = [...new Set(scProductIds), ...new Set(scSubProductIds)];

        const scProducts = await queryGetScProducts(scProductIdsUniq);

        // item
        newItems = scProducts?.map(product => {
            const campaignItem = infoCampaign?.campaignItem?.find(item => item?.sc_product_id == product?.id);
            if (!!campaignItem) {
                const { id, sync_error_message, sync_status, is_enable } = campaignItem || {};
                return {
                    campaign_item_id: id,
                    sync_error_message,
                    sync_status,
                    itemType: type,
                    ...product,
                    is_enable,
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
            }
            return null
        })?.filter(_ => !!_);

        //sub item
        newSubItems = scProducts?.map(product => {
            const campaignSubItem = infoCampaign?.campaignSubItem?.find(item => item?.sc_product_id == product?.id);
            if (!!campaignSubItem) {
                const { id, sync_error_message, sync_status, is_enable } = campaignSubItem || {};
                return {
                    campaign_item_id: id,
                    sync_error_message,
                    sync_status,
                    itemType: "variant", // case này đang chỉ dùng cho TYPE_ADD_ON_DEAL
                    ...product,
                    productVariants: product?.productVariants?.map(variant => {
                        const campaignVariantItem = infoCampaign?.campaignSubItem?.find(item => item?.sc_variant_id == variant?.id);
                        return {
                            ...variant,
                            is_enable: campaignVariantItem?.is_enable,
                            // ...(type == 'variant' ? {
                            promotion_price: campaignVariantItem?.promotion_price,
                            campaign_item_id: campaignVariantItem?.id,
                            sync_error_message: campaignVariantItem?.sync_error_message,
                            sync_status: campaignVariantItem?.sync_status || 1,
                            // } : {})
                        }
                    })
                }
            }
            return null
        })?.filter(_ => !!_);

        if (infoCampaign) {
            // const typeDiscount = DISCOUNT_BY_PERCENT
            const typeDiscount = infoCampaign?.discount_type == DISCOUNT_BY_VALUE ? DISCOUNT_BY_VALUE : DISCOUNT_BY_PERCENT
            // ban đầu mặc định là %, nhưng vì làm đồng bộ CT về qua extension mà có CT nó cho đồng bộ theo số tiên nên cần sửa lại như này, init value là theo % rồi 
            // check luồng của v2 này không có chỗ nào update lại value này => tạm coi là không có impact
            const check =  // infoCampaign?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type || // đồng bộ qua extension thì CT mua sỉ giá hời này có cả option theo gian hàng nên chỗ này cần bổ sung
                infoCampaign?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type || infoCampaign?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type
            formValues = {
                ...formValues,
                id: infoCampaign?.id,
                name: (isCopy ? "Sao chép " : "") + (infoCampaign?.name?.trim() || "--"),
                status: infoCampaign?.status,
                store: infoCampaign?.store_id,
                channel: infoCampaign?.connector_channel_code,
                type: from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type,
                typeDiscount,// infoCampaign?.discount_type == 1 ? 1 : 2,
                typeItem: check ? 1 : (infoCampaign?.item_type || 2),
                source: infoCampaign?.source || SOURCE_SHOP,
                purchase_limit: infoCampaign?.purchase_limit,
                quantity: !!infoCampaign?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0],
                timeValue: [new Date(infoCampaign?.start_time * 1000), new Date(infoCampaign?.end_time * 1000)],
            }

            setInfoStore({
                id: infoCampaign?.store_id,
                channel: infoCampaign?.connector_channel_code,
            });

            let rule_type = 0;
            infoCampaign?.bundleDealRule?.forEach((rule, idx) => {
                if (idx == 0) {
                    rule_type = rule?.rule_type;
                    setRuleType(rule?.rule_type);
                }
                const ts = Date.now();
                const _key = ts + idx;

                const key1 = `bundle_rule_${_key}`;
                const key2 = `bundle_rule_${_key}_value`;
                const _value = rule_type == 1 ? rule?.discount_value : rule_type == 2 ? rule?.discount_percentage : rule_type == 3 ? rule?.fix_price : ''
                if (rule?.min_amount > 0 && _value > 0) {
                    formValues[key1] = rule?.min_amount;
                    formValues[key2] = _value
                    bundleRule.push(_key)
                }
            })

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
                            // formValues[`campaign-${product?.id}-discount-value`] = minPriceVariant * dataSource?.discount_percent / 100
                            formValues[`campaign-${product?.id}-discount-percent`] = dataSource?.discount_percent
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant * (1 - dataSource?.discount_percent / 100)
                        }
                        else {
                            // nếu không có discount_percent
                            // formValues[`campaign-${product?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant
                        }
                    }
                    else if (typeDiscount == DISCOUNT_BY_VALUE) {
                        if (!!dataSource?.promotion_price) {
                            // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                            // formValues[`campaign-${product?.id}-discount-value`] = (minPriceVariant - dataSource?.promotion_price)
                            formValues[`campaign-${product?.id}-discount-percent`] = (minPriceVariant - dataSource?.promotion_price) / minPriceVariant * 100
                            formValues[`campaign-${product?.id}-promotion_price`] = dataSource?.promotion_price
                        }
                        else {
                            // formValues[`campaign-${product?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-promotion_price`] = minPriceVariant
                        }
                    }

                    if (!campaignItem) {
                        formValues[`campaign-${product?.id}-active`] = false
                    } else
                        if (product?.is_enable != null)
                            formValues[`campaign-${product?.id}-active`] = product?.is_enable != 2
                        else formValues[`campaign-${product?.id}-active`] = product?.sum_sellable_stock > 0 ? true : false; //data cũ
                    // formValues[`campaign-${product?.id}-purchase_limit`] = (dataSource?.promotion_stock) ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                    // formValues[`campaign-${product?.id}-quantity_per_user`] = dataSource?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                    // formValues[`campaign-${product?.id}-purchase_limit_number`] = dataSource?.promotion_stock || 1
                    // formValues[`campaign-${product?.id}-quantity_per_user_number`] = dataSource?.purchase_limit || 1
                }

                if (type == 'variant') {
                    (product?.productVariants || []).forEach((variant, idx) => {
                        const campaignItem = infoCampaign?.campaignItem?.find(item => item?.sc_variant_id == variant?.id);
                        const dataSource = [SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(from == 'template' ? infoCampaign?.campaign_type : infoCampaign?.type) == 1 ? campaignItem?.mktItemFlashSale : campaignItem?.mktItemDiscount;

                        if (!campaignItem) {
                            formValues[`campaign-${product?.id}-${variant?.id}-active`] = false
                            // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                            formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                            formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = ''
                            // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                            // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = 1
                            // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                            // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = 1
                            return;
                        }
                        if (variant?.is_enable != null)
                            formValues[`campaign-${product?.id}-${variant?.id}-active`] = variant?.is_enable != 2
                        else formValues[`campaign-${product?.id}-${variant?.id}-active`] = variant?.sellable_stock > 0 ? true : false; //data cũ

                        if (typeDiscount == DISCOUNT_BY_PERCENT) {
                            // update logic ngày 10/4: bug: khi thay đổi giá sản phẩm => giá sau giảm phải được tính lại theo discount_percent, theo logic cũ là check nếu tồn tại discount_percent thì tính promotion_price, và tồn tại promotion_price thì tính discount_percent => sai
                            // => bắt buộc rơi vào condition này thì phải có discount_percent
                            if (!!dataSource?.discount_percent) {
                                // nếu có giá trị discount_percent
                                // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price * dataSource?.discount_percent / 100
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = dataSource?.discount_percent
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price * (1 - dataSource?.discount_percent / 100)
                            }
                            else {
                                // nếu không có discount_percent
                                // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price
                            }
                        }
                        else if (typeDiscount == DISCOUNT_BY_VALUE) {
                            if (!!dataSource?.promotion_price) {
                                // nếu tồn tại promotion_price thì sẽ tính dựa trên promotion_price
                                // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = variant?.price - dataSource?.promotion_price
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = (variant?.price - dataSource?.promotion_price) / variant?.price * 100
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = dataSource?.promotion_price
                            }
                            else {
                                // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = variant?.price
                            }
                        }
                    })
                }
            });

            // sub item // tạm thời xử lý cho chương trình Mua kèm deal sốc shopee - only view
            newSubItems.forEach(product => {
                // hiện case này chỉ dùng cho TYPE_ADD_ON_DEAL => mặc định variant
                (product?.productVariants || []).forEach((variant, idx) => {
                    const campaignSubItem = infoCampaign?.campaignSubItem?.find(item => item?.sc_variant_id == variant?.id);

                    if (!campaignSubItem) {
                        formValues[`campaign-${product?.id}-${variant?.id}-active_sub_item`] = false
                        return;
                    }
                    if (variant?.is_enable != null)
                        formValues[`campaign-${product?.id}-${variant?.id}-active_sub_item`] = variant?.is_enable != 2
                    else formValues[`campaign-${product?.id}-${variant?.id}-active_sub_item`] = variant?.sellable_stock > 0 ? true : false; //data cũ
                })
                // }
            });
            setInitialValues(prev => ({ ...prev, ...formValues }));
        }

        setCampaignItems(newItems?.slice(0, MAX_CAMPAIGN_ITEMS));
        setCampaignSubItems(newSubItems?.slice(0, MAX_CAMPAIGN_ITEMS))
        setBundleDealRule(bundleRule)
    };

    const values = useMemo(() => {
        return {
            initialValues, validateSchema, setInitialValues, queryVariables, storeOptions, addCampaignItemsManual, bundleDealRule, setBundleDealRule, ruleType, setRuleType,
            buildStateFromCampaignItems, campaignItems, channelCampaign, paramsQuery, setCampaignItems, logisticsChannel, campaignSubItems, setCampaignSubItems, getLogisticByChannel, setInfoStore, variantsPriceChanged
        }
    }, [initialValues, validateSchema, queryVariables, buildStateFromCampaignItems, campaignItems,
        channelCampaign, paramsQuery, addCampaignItemsManual, logisticsChannel, campaignSubItems, bundleDealRule, getLogisticByChannel, variantsPriceChanged]);

    return (
        <MarketingContext2.Provider value={values}>
            {children}
        </MarketingContext2.Provider>
    )
}