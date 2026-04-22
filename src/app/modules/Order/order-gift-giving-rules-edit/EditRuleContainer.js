import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import dayjs from 'dayjs'
import { Field, useFormikContext } from 'formik'
import { default as React, useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { useToasts } from 'react-toast-notifications'
import { InputVertical } from '../../../../_metronic/_partials/controls'
import query_coGiftGetCampaignDetail from '../../../../graphql/query_coGiftGetCampaignDetail'
import Action from '../order-gift-giving-rules-create/component/Action'
import Condition from '../order-gift-giving-rules-create/component/Condition'
// import { ExitModal, ModalConformAction } from '../order-gift-giving-rules-create/component/Modals'
import Other from '../order-gift-giving-rules-create/component/Other'
import { PREHANDLE_STATUS, TYPE_SC, TYPE_SME, prepareForCreate } from '../order-gift-giving-rules-create/config'
import { useIntl } from 'react-intl'
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic'
import mutate_coGiftUpdateCampaign from '../../../../graphql/mutate_coGiftUpdateCampaign'
import query_sme_catalog_product_v3 from '../../../../graphql/query_sme_catalog_product_v3'
import query_scGetSmeProductByListId2 from '../../../../graphql/query_scGetSmeProductByListId2'

const EditRuleContainer = ({ campaign_id }) => {
    const { values, validateForm, handleSubmit, setErrors, setFieldValue, setValues } = useFormikContext()
    const history = useHistory();
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    // const [exit, setExit] = useState(null)

    const { data: detailData } = useQuery(query_coGiftGetCampaignDetail, {
        variables: {
            campaign_id
        }
    })
    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const [getDataProduct] = useLazyQuery(query_sme_catalog_product_v3, { fetchPolicy: 'cache-and-network' });
    const [getDataScProduct] = useLazyQuery(query_scGetSmeProductByListId2, { fetchPolicy: 'cache-and-network' });

    const fillData = async (detailData, dataStore) => {
        const detail = detailData?.coGiftGetCampaignDetail
        const check_other = [];
        const check_1 = []
        if (!!detail) {
            if (detail?.apply_type == "parallel") check_other.push(1);
            if (detail?.check_stock == 1) check_other.push(2);
            if (detail?.act_is_multiple == 1) check_1.push(2);
            if (detail?.act_same_reward == 1) check_1.push(1)

            const is_type_sme = detail?.item_by_type == TYPE_SME
            const is_type_sc = detail?.item_by_type == TYPE_SC

            const channels = detail?.cond_connector_channel_code?.map(code => {
                const _channel = dataStore?.op_connector_channels?.find(c => c?.code == code)
                if (!!_channel) return {
                    label: _channel?.name,
                    logo: _channel?.logo_asset_url,
                    value: _channel?.code
                }
                return null
            })?.filter(c => !!c);

            const stores = detail?.cond_store_id?.map(sid => {
                const _store = dataStore?.sc_stores?.find(s => s?.id == +sid)
                if (!!_store) {
                    const channel = dataStore?.op_connector_channels?.find(c => c?.code == _store?.connector_channel_code)
                    return {
                        label: _store?.name,
                        logo: channel?.logo_asset_url,
                        value: _store?.id,
                        channel: channel?.code
                    }
                }
                return null;
            })?.filter(s => !!s)

            const now = dayjs().unix();
            const _start = !detail?.cond_start_date && !detail?.cond_end_date ? dayjs(new Date(Date.now() - 1000 * 60)).unix() : dayjs(detail?.cond_start_date).unix(); // trường hợp không có start date và không có end date thì coi là đang diễn ra
            const isUpcoming = _start > now;
            const listCondGiftItems = detailData?.coGiftGetCampaignDetail?.listCondGiftItems ?? [];
            const listGiftRewards = detailData?.coGiftGetCampaignDetail?.listGiftRewards ?? []

            const productIds = listGiftRewards?.map(p => p?.sme_product_id)
            const scProductIds = []
            listCondGiftItems?.forEach(item => {
                if (!productIds?.includes(item?.sme_product_id) && is_type_sme) productIds.push(item?.sme_product_id);
                if (is_type_sc) scProductIds.push(item?.sc_product_id)
            })

            let whereCondition = {
                id: { _in: productIds }
            }
            const { data: productData } = await getDataProduct({ variables: { where: whereCondition, limit: 1000 } }) // chú ý chỗ này, đang coi số lượng sản phẩm nhỏ
            const products = productData?.sme_catalog_product ?? [] // trong này chứa cả quà và hàng hoá kho

            let scProducts = [];
            if (!!scProductIds.length) {
                const { data: _scProducts } = await getDataScProduct({
                    variables: {
                        list_product_id: scProductIds
                    }
                })
                scProducts = _scProducts?.scGetSmeProductByListId || []
            }

            const isFixed = detail?.act_type == 'fixed'
            // product
            const mapId = {}
            const key_product = products?.map(p => {
                const items = listCondGiftItems?.filter(it => it?.sme_product_id == p?.id)
                if (!!items?.length) {
                    const sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(variant => {
                        const item = items?.find(item => item?.sme_variant_id == variant?.id)
                        if (!!item) {
                            mapId['cond_' + variant?.id] = item?.id
                            return { ...variant, minBuy: item?.min_quantity, _id: item?.id } // _id này sẽ dùng để map lại quà tặng
                        }
                        return null
                    })?.filter(_ => !!_)
                    return { ...p, sme_catalog_product_variants }
                }
                return null
            })?.filter(_ => !!_)

            // sc_product
            const key_sc_product = scProducts?.map(p => {
                const items = listCondGiftItems?.filter(it => it?.sc_product_id == p?.id)
                if (!!items?.length) {
                    const productVariants = p?.productVariants?.map(variant => {
                        const item = items?.find(item => item?.sc_variant_id == variant?.id)
                        if (!!item) {
                            return { ...variant, minBuy: item?.min_quantity, _id: item?.id } // _id này sẽ dùng để map lại quà tặng
                        }
                        return null
                    })?.filter(_ => !!_)
                    return { ...p, productVariants }
                }
                return null
            })?.filter(_ => !!_)

            // gifts
            const gifts = {}

            if (isFixed) {
                // fixed: sản phẩm độc lập với quà tặng
                const fixed = products?.map(p => {
                    const items = listGiftRewards?.filter(it => it?.sme_product_id == p?.id)
                    if (!!items?.length) {
                        const sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(variant => {
                            const item = items?.find(item => item?.sme_variant_id == variant?.id)
                            if (!!item) {
                                mapId['fixed_' + variant?.id] = item?.id
                                return { ...variant, minBuy: item?.quantity }
                            }
                            return null
                        })?.filter(_ => !!_)
                        return { ...p, sme_catalog_product_variants }
                    }
                    return null
                })?.filter(_ => !!_)
                gifts['fixed'] = fixed
            }
            else {
                const noProduct = listCondGiftItems?.length == 0;
                if (noProduct) {
                    // gifts.multiple1: không có sản phẩm, chí có  quà tặng
                    const multiple1 = products?.map(p => {
                        const items = listGiftRewards?.filter(it => it?.sme_product_id == p?.id)
                        if (!!items?.length) {
                            const sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(variant => {
                                const item = items?.find(item => item?.sme_variant_id == variant?.id)
                                if (!!item) {
                                    mapId['multiple1_' + variant?.id] = item?.id
                                    return { ...variant, minBuy: item?.quantity }
                                }
                                return null
                            })?.filter(_ => !!_)
                            return { ...p, sme_catalog_product_variants }
                        }
                        return null
                    })?.filter(_ => !!_)
                    gifts['multiple1'] = multiple1
                }
                else {
                    const isSame = detailData?.coGiftGetCampaignDetail?.act_same_reward == 1
                    if (isSame) {
                        const multiple2 = products?.map(p => {
                            const items = listGiftRewards?.filter(it => it?.sme_product_id == p?.id) // trường hợp này data trong list này sẽ bị lặp, chỉ khác nhau ở id và gift_cond_item_id
                            if (!!items?.length) {
                                const sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(variant => {
                                    const item = items?.filter(item => item?.sme_variant_id == variant?.id)// chú ý chỗ này phải dùng filter vì data bị lặp
                                    if (!!item?.length) {
                                        item?.forEach(_ => {
                                            mapId['multiple2_' + _?.gift_cond_item_id + "_" + variant?.id] = _?.id
                                        })
                                        return { ...variant, minBuy: item[0]?.quantity }
                                    }
                                    return null
                                })?.filter(_ => !!_)
                                return { ...p, sme_catalog_product_variants }
                            }
                            return null
                        })?.filter(_ => !!_)
                        gifts['multiple2'] = multiple2
                    }
                    else {
                        listCondGiftItems?.forEach(vItem => {
                            const itemRewards = listGiftRewards?.filter(item => item?.gift_cond_item_id == vItem?.id)
                            const __ = products?.map(p => {
                                const items = itemRewards?.filter(it => it?.sme_product_id == p?.id)
                                if (!!items?.length) {
                                    const sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(variant => {
                                        const item = items?.find(item => item?.sme_variant_id == variant?.id)
                                        if (!!item) {
                                            mapId[item?.gift_cond_item_id + "_" + variant?.id] = item?.id
                                            return { ...variant, minBuy: item?.quantity }
                                        }
                                        return null
                                    })?.filter(_ => !!_)
                                    return { ...p, sme_catalog_product_variants }
                                }
                                return null
                            })?.filter(_ => !!_)
                            if (is_type_sme) gifts[vItem?.sme_variant_id] = __
                            if (is_type_sc) gifts[vItem?.sc_variant_id] = __
                        })
                    }
                }
            }
            // gifts.multiple2: tặng quà giống nhau
            // gifts.[key]: key: product.variant.id: tặn quà khác nhau
            const check_timeHappening = detail?.cond_start_date != null || detail?.cond_end_date != null
            const _values = {
                name: detail?.name,
                check_channel: detail?.cond_connector_channel_code != null,
                channel: channels,
                check_store: detail?.cond_store_id != null,
                store: stores,
                check_minPrice: detail?.cond_min_price != null,
                minPrice: detail?.cond_min_price ?? 0,
                timeHappening: check_timeHappening ? [detail?.cond_start_date ? new Date(detail?.cond_start_date) : new Date(detail?.created_at), new Date(detail?.cond_end_date)] : [],
                check_timeHappening: check_timeHappening,
                check_product: !!detail?.cond_by_item,
                products: key_product,
                scProducts: key_sc_product,
                radio_single_1: detail?.act_type,
                radio_single_2: detail?.act_add_gift_type,
                check_1: check_1,
                check_other: check_other,
                gifts: gifts,
                isEditButDisable: !isUpcoming,
                isEdit: true,
                mapId: mapId,
                item_by_type: detail?.item_by_type || TYPE_SME,
            }
            console.log(_values, 'value')
            setValues(_values)
        }
    }

    useEffect(() => {
        fillData(detailData, dataStore)
    }, [detailData, dataStore])

    const [update] = useMutation(mutate_coGiftUpdateCampaign)

    const onUpdate = async (values) => {
        try {
            // let list_gift_groups = [];
            let list_reward = []; // chú ý cần phải fill lại id vào đây
            let list_cond_item = [] // chú ý cần phải fill lại id vào đây
            const isFixed = values['radio_single_1'] == 'fixed'
            const is_type_sc = values['item_by_type'] == TYPE_SC;
            const is_type_sme = values['item_by_type'] == TYPE_SME;
            const variants = is_type_sme ? values['products']?.map(p => p?.sme_catalog_product_variants)?.flat() : is_type_sc ? values['scProducts']?.map(p => p?.productVariants)?.flat() : [];
            const mapId = values['mapId'];
            const cond_by_item = !!values['check_product'] ? 1 : 0;

            if (isFixed) {
                const gifts = values['gifts']['fixed']?.map(p => p?.sme_catalog_product_variants)?.flat();
                list_reward = gifts?.map(v => {
                    const _id = mapId['fixed_' + v?.id]
                    return {
                        quantity: v?.minBuy,
                        sme_product_id: v?.product_id,
                        sme_variant_id: v?.id,
                        sme_variant_sku: v?.sku,
                        ...(!!_id ? {
                            id: _id // được gắn vào trong hàm fillData
                        } : {})
                    }
                })

                list_cond_item = cond_by_item ? variants?.map(v => {
                    const _id = mapId['cond_' + v?.id]
                    if (is_type_sme)
                        return {
                            min_quantity: v?.minBuy,
                            sme_product_id: v?.product_id,
                            sme_variant_id: v?.id,
                            sme_variant_sku: v?.sku,
                            ...(!!_id ? {
                                id: _id // được gắn vào trong hàm fillData
                            } : {})
                        }
                    if (is_type_sc)
                        return {
                            min_quantity: v?.minBuy,
                            sc_product_id: v?.sc_product_id,
                            sc_variant_id: v?.id,
                            sc_variant_sku: v?.sku,
                            ...(!!_id ? {
                                id: _id // được gắn vào trong hàm fillData
                            } : {})
                        }
                    return null
                })?.filter(Boolean) : []
            }
            else {
                const act_same_reward = values['check_1']?.includes(1);
                if (!cond_by_item) { addToast(formatMessage({ defaultMessage: "Vui lòng chọn sản phẩm chính để thực hiện tặng quà" })); return; }

                if (variants?.length) {
                    variants?.forEach(v => {
                        const gifts = (act_same_reward ? values['gifts']["multiple2"] : values['gifts'][v?.id] ?? [])?.map(p => p?.sme_catalog_product_variants)?.flat()
                        const _id = mapId['cond_' + v?.id]
                        const item = is_type_sme ? {
                            min_quantity: v?.minBuy,
                            sme_product_id: v?.product_id,
                            sme_variant_id: v?.id,
                            sme_variant_sku: v?.sku,
                            list_reward: gifts?.map(g => {
                                let _key = "";
                                if (!!_id) {
                                    if (act_same_reward) {
                                        _key = 'multiple2_' + _id + '_' + g?.id
                                    } else {
                                        _key = _id + '_' + g?.id
                                    }
                                }
                                const __id = !!_key ? mapId[_key] : 0

                                return {
                                    quantity: g?.minBuy,
                                    sme_product_id: g?.product_id,
                                    sme_variant_id: g?.id,
                                    sme_variant_sku: g?.sku,
                                    ...(!!__id ? {
                                        id: __id // được gắn vào trong hàm fillData
                                    } : {})
                                }
                            }),
                            ...(!!_id ? {
                                id: _id // được gắn vào trong hàm fillData
                            } : {})
                        } : is_type_sc ? {
                            min_quantity: v?.minBuy,
                            sc_product_id: v?.sc_product_id,
                            sc_variant_id: v?.id,
                            sc_variant_sku: v?.sku,
                            list_reward: gifts?.map(g => {
                                let _key = "";
                                if (!!_id) {
                                    if (act_same_reward) {
                                        _key = 'multiple2_' + _id + '_' + g?.id
                                    } else {
                                        _key = _id + '_' + g?.id
                                    }
                                }
                                const __id = !!_key ? mapId[_key] : 0

                                return {
                                    quantity: g?.minBuy,
                                    sme_product_id: g?.product_id,
                                    sme_variant_id: g?.id,
                                    sme_variant_sku: g?.sku,
                                    ...(!!__id ? {
                                        id: __id // được gắn vào trong hàm fillData
                                    } : {})
                                }
                            }),
                            ...(!!_id ? {
                                id: _id // được gắn vào trong hàm fillData
                            } : {})
                        } : null
                        if (!!item)
                            list_cond_item.push(item)
                    })
                }
                else {// trường hợp không chọn hàng hoá thì vẫn gửi quà tặng lên
                    const gifts = (values['gifts']["multiple1"] ?? [])?.map(p => p?.sme_catalog_product_variants)?.flat()
                    list_reward = gifts?.map(g => {
                        const _id = mapId['fixed_' + g?.id]
                        return {
                            quantity: g?.minBuy,
                            sme_product_id: g?.product_id,
                            sme_variant_id: g?.id,
                            sme_variant_sku: g?.sku,
                            ...(!!_id ? {
                                id: _id // được gắn vào trong hàm fillData
                            } : {})
                        }
                    })
                }
            }

            const channelAll = values['channel']?.find(c => c?.value == "all")
            const channel = !!channelAll ? channelAll?.secondaryValue : (values['channel'] ?? [])?.map(c => c?.value)

            const storeAll = values['store']?.find(c => c?.value == "all")
            const store = !!storeAll ? storeAll?.secondaryValue : (values['store'] ?? [])?.map(c => c?.value)

            const payload = {
                gift_campaign_info: {
                    cond_by_item: !!values['check_product'] ? 1 : 0,
                    ...(!!values['check_product'] ? { item_by_type: values['item_by_type'] } : {}),
                    ...(values['check_channel'] ? { cond_connector_channel_code: channel } : {}),
                    ...(values['check_timeHappening'] ? {
                        cond_end_date: dayjs(values['timeHappening'][1]).second(59).format("YYYY-MM-DD HH:mm:ss"),
                        cond_start_date: dayjs(values['timeHappening'][0]).second(0).format("YYYY-MM-DD HH:mm:ss"),
                    } : {}),
                    ...(values['check_minPrice'] ? { cond_min_price: values['minPrice'] } : {}),
                    ...(values['check_store'] ? { cond_store_id: store } : {}),
                    name: values['name'],
                    apply_type: values['check_other']?.includes(1) ? "parallel" : "priority",
                    check_stock: values['check_other']?.includes(2) ? 1 : 0,
                    act_add_gift_type: values['radio_single_2'],
                    act_is_multiple: values['check_1']?.includes(2) ? 1 : 0,
                    act_same_reward: values['check_1']?.includes(1) ? 1 : 0,
                    act_type: values['radio_single_1'],
                    id: campaign_id
                },
                list_cond_item: list_cond_item,
                list_reward: list_reward, // quantity: g?.minBuy,
            }
            // console.log({ payload });
            // return;
            const res = await update({ variables: payload })
            if (res?.data?.coGiftUpdateCampaign?.success == 1) {
                addToast(res?.data?.coGiftUpdateCampaign?.message || formatMessage({ defaultMessage: "Cập nhật quy tắc thành công" }), { appearance: 'success' })
                history.push(`/orders/gift-giving-rules/list`);
                return;
            }
            else {
                if (!!res?.data?.coGiftUpdateCampaign?.message) {
                    addToast(res?.data?.coGiftUpdateCampaign?.message, { appearance: 'error' })
                    return;
                }
                addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: 'error' })
            }
        }
        catch (e) {
            console.log(e);
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: 'error' })
        }
    }

    return (
        <div>
            <div className="row p-4 align-items-center m-0 border">
                <div className="col-2">
                    {formatMessage({ defaultMessage: 'Tên chương trình' })}
                    <span style={{ color: 'red' }}>*</span>
                </div>
                <div className='col-6'>
                    <Field
                        name="name"
                        component={InputVertical}
                        placeholder=""
                        required
                        customFeedbackLabel={' '}
                        countChar
                        maxChar={120}
                        disabled={!!values['isEditButDisable']}
                    />
                </div>
            </div>

            <Condition dataStore={dataStore} />
            <Action dataStore={dataStore} />
            <Other />
            <div className='mt-10 d-flex justify-content-end w-100'>
                <button
                    type="button"
                    onClick={() => {
                        history.push(`/orders/gift-giving-rules/list`);
                    }}
                    className="btn btn-secondary mr-4"
                    style={{ width: 120 }}
                >
                    {formatMessage({ defaultMessage: 'HUỶ BỎ' })}
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={async () => {
                        setFieldValue("__changed__", false)
                        const res = await prepareForCreate(validateForm, values, setErrors, handleSubmit)
                        if (res.length) {
                            if (res.includes(PREHANDLE_STATUS.MISS_PRODUCT)) addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm chính' }), { appearance: 'error' })
                            if (res.includes(PREHANDLE_STATUS.MISS_FIELD)) addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                            return;
                        }
                        onUpdate(values);
                    }}
                    style={{ width: 120 }}
                >
                    {formatMessage({ defaultMessage: 'CẬP NHẬT' })}
                </button>
            </div>
        </div>
    )
}

export default EditRuleContainer
