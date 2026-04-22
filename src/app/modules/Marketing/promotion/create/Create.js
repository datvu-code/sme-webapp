import React, { useEffect, useMemo, useState } from 'react';
import Promotion from '../Promotion';
import { DISPLAY_MODE_PUBLIC, OPTIONS_TYPE_LIMIT, TYPE_NO_LIMIT, TYPE_ORDER, TYPE_PERCENTAGE, TYPE_SME } from '../promotion-helper';
import { get_init_action_promotion, get_init_base_info_promotion, get_init_condition_channel_and_store_promotion, get_init_condition_crm_promotion, get_init_condition_promotion, get_init_items_promotion } from '../promotion-helper';
import { PROMOTION_SCRIPT } from '../promotion-script';
import { usePromotionContext } from '../PromotionContext';

const Create = ({ detail, loading }) => {
    const { dataStore } = usePromotionContext()
    const initValues = useMemo(() => {
        return {
            // condition
            [PROMOTION_SCRIPT.cond_product_type_enable]: true,
            [PROMOTION_SCRIPT.cond_product_type]: TYPE_SME,
            [PROMOTION_SCRIPT.cond_channel_enable]: true,
            [PROMOTION_SCRIPT.cond_store_enable]: true,
            [PROMOTION_SCRIPT.cond_crm_customer_enable]: true,
            [PROMOTION_SCRIPT.cond_min_order_amount_enable]: true,
            [PROMOTION_SCRIPT.cond_min_product_quantity_enable]: true,

            // action
            [PROMOTION_SCRIPT.act_type_apply]: TYPE_ORDER,
            [PROMOTION_SCRIPT.act_discount_type]: TYPE_PERCENTAGE,
            [PROMOTION_SCRIPT.act_display_mode]: DISPLAY_MODE_PUBLIC,
            [PROMOTION_SCRIPT.act_max_discount_price]: OPTIONS_TYPE_LIMIT.find(_ => _.value == TYPE_NO_LIMIT)
        }
    }, [])

    const baseInit = useMemo(() => {
        if (!!detail)
            return get_init_base_info_promotion(detail, true);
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
            get_init_items_promotion(detail, true).then(data => {
                setInitItems(data)
            });
    }, [detail])


    return (
        <Promotion initValues={!!detail ? {
            ...baseInit,
            ...conditionOriginInit,
            ...conditionChannelAndStoreInit,
            ...conditionCrmInit,
            ...actionInit,
            ...initItems,
            promotion_id: null
        } : initValues} loading={loading} />
    )
}

export default Create