import React, { useEffect, useMemo, useState } from 'react'
import GiftContainer from '../GiftContainer'
import {
    get_init_action_gift_campaign,
    get_init_base_info_gift_campaign,
    get_init_condition_channel_and_store_promotion,
    get_init_condition_crm_gift_campaign,
    get_init_condition_gift_campaign,
    get_init_gifts_gift_campaign,
    get_init_products_gift_campaign,
} from '../init';
import { useGiftCampaignContext } from '../GiftCampaignContext';

const GiftCampaignDetail = ({ detail, isCopy = false, loading }) => {
    const { dataStore } = useGiftCampaignContext();

    const baseInit = useMemo(
        () => detail ? get_init_base_info_gift_campaign(detail) : {},
        [detail]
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


    const initialValues = useMemo(() => ({
        ...baseInit,
        ...crmConditionInit,
        ...conditionInit,
        ...channelStoreInit,
        ...actionInit,
        ...productsInit,
        ...giftsInit,
    }), [baseInit, conditionInit, channelStoreInit, actionInit, productsInit, giftsInit, crmConditionInit]);

    console.log(initialValues, 'initialValues')
    return (
        <GiftContainer
            initialValues={initialValues}
            loading={loading || productsLoading || giftsLoading || crmConditionLoading}
            action="detail"
        />
    )
}

export default GiftCampaignDetail;
