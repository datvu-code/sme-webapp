import React, { useEffect, useMemo, useState } from 'react';
import Promotion from '../Promotion';
import { usePromotionContext } from '../PromotionContext';
import { get_init_action_promotion, get_init_base_info_promotion, get_init_condition_channel_and_store_promotion, get_init_condition_crm_promotion, get_init_condition_promotion, get_init_items_promotion } from '../promotion-helper';

const Detail = ({ detail, loading }) => {
    const { dataStore } = usePromotionContext()

    const baseInit = useMemo(() => {
        if (!!detail)
            return get_init_base_info_promotion(detail);
        return {}
    }, [detail])

    const conditionOriginInit = useMemo(() => {
        if (!!detail)
            return get_init_condition_promotion(detail);
        return {}
    }, [detail])

    const conditionChannelAndStoreInit = useMemo(() => {
        if (!!detail)
            return get_init_condition_channel_and_store_promotion(detail, dataStore);
        return {}
    }, [detail, dataStore])

    const [conditionCrmInit, setConditionCrmInit] = useState({})
    useEffect(() => {
        if (!!detail)
            get_init_condition_crm_promotion(detail).then(data => {
                setConditionCrmInit(data)
            });
    }, [detail])

    const actionInit = useMemo(() => {
        if (!!detail)
            return get_init_action_promotion(detail);
        return {}
    }, [detail, dataStore])

    const [initItems, setInitItems] = useState([])
    useEffect(() => {
        if (!!detail)
            get_init_items_promotion(detail).then(data => {
                setInitItems(data)
            });
    }, [detail])
    return (
        <Promotion initValues={
            {
                ...baseInit,
                ...conditionOriginInit,
                ...conditionChannelAndStoreInit,
                ...conditionCrmInit,
                ...actionInit,
                ...initItems,
            }
        } loading={loading} action='detail' />
    )
}

export default Detail