import React, { useLayoutEffect, useMemo } from 'react'
import FilterGiftGivingRules from './filter'
import TableGiftGivingRules from './TableGiftGivingRules'
import { Card, CardBody } from '../../../../_metronic/_partials/controls'
import { Helmet } from 'react-helmet-async'
import { useSubheader } from '../../../../_metronic/layout'
import { useIntl } from 'react-intl'
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic'
import { useQuery } from '@apollo/client'
import queryString from 'querystring';
import { useLocation } from "react-router-dom";
import dayjs from 'dayjs';

const OrderGiftGivingRules = () => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Quy tắc tặng quà' }),
            },
            {
                title: formatMessage({ defaultMessage: 'Danh sách quy tắc tặng quà' }),
            },
        ])
    }, []);

    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const apply_type = useMemo(() => {
        return params?.apply_type
    }, [params?.apply_type])

    const channel = useMemo(() => {
        let _currentChannel = (params?.channel?.split(",") ?? [])?.filter(_ => !!_);
        return _currentChannel;
    }, [params.channel]
    );

    const stores = useMemo(() => {
        let _currentStores = (params?.stores?.split(",") ?? [])?.filter(_ => !!_)?.map(s => +s)
        return _currentStores;
    }, [params.stores]
    );

    const name = useMemo(() => {
        return params?.q ?? ''
    }, [params?.q])

    const status = useMemo(() => {
        return params?.type ?? ''
    }, [params?.type])

    const range_time = useMemo(() => {
        const _rang_time = params?.range_time?.trim();
        return !!_rang_time ? _rang_time?.split(",")?.map(t => dayjs.unix(t).format("YYYY-MM-DD HH:mm:ss")) : []
    }, [params?.range_time])

    const filters = useMemo(() => {
        return {
            ...(!!apply_type ? { apply_type: apply_type } : {}),
            ...(!!channel?.length ? { cond_connector_channel_code: channel } : {}),
            ...(!!stores?.length ? { cond_store_id: stores } : {}),
            ...(!!name ? { name } : {}),
            ...(!!range_time.length ? { range_time: range_time } : {}),
            ...(!!status ? { status: status } : {})
        }
    }, [apply_type, channel, stores, range_time, status, name])

    return (
        <>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Danh sách quy tắc tặng quà" }) + ' - UpS'}
                defaultTitle={formatMessage({ defaultMessage: "Danh sách quy tắc tặng quà" }) + ' - UpS'}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Danh sách quy tắc tặng quà" }) + ' - UpS'} />
            </Helmet>

            <div>
                <FilterGiftGivingRules dataStore={dataStore} loadingStore={loadingStore} filters={filters} />
                <TableGiftGivingRules dataStore={dataStore} filters={filters} />
            </div>
        </>
    )
}

export default OrderGiftGivingRules

export const actionKeys = {
    "order_gift_giving_rules_views": {
        router: '/orders/gift-giving-rules/list',
        actions: [
            "query_sc_stores_basic", "mktCampaignAggregate", "coGiftGetCampaign", "coGiftAggregateCampaign",
        ],
        name: 'Xem quy tắc tặng quà',
        group_code: 'order_gift_giving_rule',
        group_name: 'Quy tắc tặng quà',
        cate_code: '',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_gift_giving_rules_action": {
        router: '/orders/gift-giving-rules/list',
        actions: [
            "coGiftChangeActiveCampaign",
            'coGiftEndCampaign',
            'coGiftDeleteCampaign',
            'coGiftChangePriorityCampaign',
            'coExportOrderGiftCampaign',
            'coGiftAddCampaign',
            'query_sc_stores_basic',
            'sme_catalog_product_tags',
            'sme_catalog_product',
            'scGetProductVariantLinked',
            'coGiftGetCampaignDetail'
        ],
        name: 'Thao tác với tắc tặng quà',
        group_code: 'order_gift_giving_rule',
        group_name: 'Quy tắc tặng quà',
        cate_code: '',
        cate_name: 'Quản lý đơn hàng',
    }
}