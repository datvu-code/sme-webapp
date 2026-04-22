import React, { useEffect, useMemo, useState } from 'react'
import { GIFT_APPLY_MODE_OPTIONS, TYPE_SME } from '../constant'
import GiftContainer from '../GiftContainer'
import { useGiftCampaignContext } from '../GiftCampaignContext';
import { get_init_base_info_gift_campaign, get_init_condition_gift_campaign, get_init_condition_channel_and_store_promotion, get_init_action_gift_campaign, get_init_gifts_gift_campaign, get_init_products_gift_campaign, get_init_condition_crm_gift_campaign } from '../init';
import { SCRIPT_GIFT_CAMPAIGN } from '../scripts';

const GiftCampaignCreate = ({ detail, loading, isCopy }) => {
    const initialValues = useMemo(() => {
        return {
            [SCRIPT_GIFT_CAMPAIGN.name]: "",
            [SCRIPT_GIFT_CAMPAIGN.channel]: [],
            [SCRIPT_GIFT_CAMPAIGN.check_channel]: true,
            [SCRIPT_GIFT_CAMPAIGN.store]: [],
            [SCRIPT_GIFT_CAMPAIGN.check_store]: true,
            [SCRIPT_GIFT_CAMPAIGN.check_minPrice]: true,
            [SCRIPT_GIFT_CAMPAIGN.timeHappening]: [],
            [SCRIPT_GIFT_CAMPAIGN.check_timeHappening]: true,
            [SCRIPT_GIFT_CAMPAIGN.check_product]: true,
            [SCRIPT_GIFT_CAMPAIGN.radio_single_1]: GIFT_APPLY_MODE_OPTIONS[0].value,
            [SCRIPT_GIFT_CAMPAIGN.check_1]: [],
            [SCRIPT_GIFT_CAMPAIGN.gifts]: {}, // để là object vì mỗi một điều kiện thì data sẽ có cấu trúc khác nhau
            [SCRIPT_GIFT_CAMPAIGN.check_other]: [],
            [SCRIPT_GIFT_CAMPAIGN.item_by_type]: TYPE_SME,
            [SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity]: true,
            [SCRIPT_GIFT_CAMPAIGN.maxOfGift]: 0,
            [SCRIPT_GIFT_CAMPAIGN.check_crm_customer]: true
        }
    }, [])

    const { dataStore } = useGiftCampaignContext();

    const baseInit = useMemo(
        () => detail ? get_init_base_info_gift_campaign(detail, isCopy) : {},
        [detail, isCopy]
    );

    const [crmConditionInit, setCrmConditionInit] = useState({});
    const [crmConditionLoading, setCrmConditionLoading] = useState(false);

    useEffect(() => {
        let mounted = true;

        const load = async () => {
            if (!detail) return setCrmConditionInit({});

            setCrmConditionLoading(true);
            try {
                const res = await get_init_condition_crm_gift_campaign(detail);
                mounted && setCrmConditionInit(res);
            } finally {
                mounted && setCrmConditionLoading(false);
            }
        };

        load();
        return () => (mounted = false);
    }, [detail]);

    const conditionInit = useMemo(
        () => detail ? get_init_condition_gift_campaign(detail) : {},
        [detail]
    );

    const channelStoreInit = useMemo(
        () => detail ? get_init_condition_channel_and_store_promotion(detail, dataStore) : {},
        [detail, dataStore]
    );

    const actionInit = useMemo(
        () => detail ? get_init_action_gift_campaign(detail) : {},
        [detail]
    );

    const [productsInit, setProductsInit] = useState({ products: [], scProducts: [] });
    const [productsLoading, setProductsLoading] = useState(false);

    useEffect(() => {
        let mounted = true;

        const load = async () => {
            if (!detail) return setProductsInit({ products: [], scProducts: [] });

            setProductsLoading(true);
            try {
                const res = await get_init_products_gift_campaign(detail, isCopy);
                mounted && setProductsInit(res);
            } finally {
                mounted && setProductsLoading(false);
            }
        };

        load();
        return () => (mounted = false);
    }, [detail, isCopy]);


    const [giftsInit, setGiftsInit] = useState({});
    const [giftsLoading, setGiftsLoading] = useState(false);

    useEffect(() => {
        let mounted = true;

        const load = async () => {
            if (!detail) return setGiftsInit({});

            setGiftsLoading(true);
            try {
                const res = await get_init_gifts_gift_campaign(detail);
                mounted && setGiftsInit(res);
            } finally {
                mounted && setGiftsLoading(false);
            }
        };

        load();
        return () => (mounted = false);
    }, [detail]);

    const initialValuesCopy = useMemo(() => ({
        ...baseInit,
        ...crmConditionInit,
        ...conditionInit,
        ...channelStoreInit,
        ...actionInit,
        ...productsInit,
        ...giftsInit,
    }), [baseInit, conditionInit, channelStoreInit, actionInit, productsInit, giftsInit, crmConditionInit]);
    return (
        <GiftContainer
            initialValues={isCopy ? initialValuesCopy : initialValues}
            action="create"
            loading={loading || productsLoading || giftsLoading || crmConditionLoading}
            isCopy={isCopy}
        />
    )
}

export default GiftCampaignCreate
