import React, { useLayoutEffect, useMemo } from 'react'
import { Card, CardBody } from '../../../../../_metronic/_partials/controls'
import { Helmet } from 'react-helmet-async'
import { useSubheader } from '../../../../../_metronic/layout'
import { useIntl } from 'react-intl'
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic'
import { useQuery } from '@apollo/client'
import queryString from 'querystring';
import { useLocation } from "react-router-dom";
import TablePromotion from './TablePromotion'
import FilterPromotion from './FilterPromotion'
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { DropdownWrapper } from '@/ui/common';

const PromotionList = () => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Khuyến mãi UpS' }),
            },
        ])
    }, []);

    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const type = useMemo(() => {
        return params?.type
    }, [params?.type])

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
        return params?.status ?? ''
    }, [params?.status])

    const range_time = useMemo(() => {
        const _rang_time = params?.range_time?.trim();
        return _rang_time
            ? _rang_time.split(",").map(Number)
            : [];
    }, [params?.range_time]);


    const filters = useMemo(() => {
        return {
            ...(!!type ? { type: type } : {}),
            ...(!!channel?.length ? { cond_connector_channel_code: channel } : {}),
            ...(!!stores?.length ? { cond_store_ids: stores } : {}),
            ...(!!name ? { name } : {}),
            ...(!!range_time.length ? { range_time: range_time } : {}),
            ...(!!status ? { status: status } : {})
        }
    }, [type, channel, stores, range_time, status, name])

    const createPromotionOptions = [
        {
            label: formatMessage({ defaultMessage: "Tạo chương trình voucher" }),
            onClick: () => {
                window.open(`/marketing/promotion/create-voucher`, '_blank')
            }
        },
        {
            label: formatMessage({ defaultMessage: "Tạo chương trình quà tặng" }),
            onClick: () => {
                window.open(`/marketing/promotion/create-gift-campaign`, '_blank')
            }
        },
    ]

    return (
        <>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Chương trình khuyến mãi UpS" }) + ' - UpS'}
                defaultTitle={formatMessage({ defaultMessage: "Chương trình khuyến mãi UpS" }) + ' - UpS'}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Chương trình khuyến mãi UpS" }) + ' - UpS'} />
            </Helmet>

            <div>
                <div className='tw-flex tw-justify-end tw-mb-4'>
                    <AuthorizationWrapper keys={['ups_marketing_list_update']}>
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: "Tạo chương trình" })}
                            variant='primary'
                            options={createPromotionOptions}
                        />
                    </AuthorizationWrapper>
                </div>
                <FilterPromotion dataStore={dataStore} loadingStore={loadingStore} filters={filters} />
                <TablePromotion dataStore={dataStore} filters={filters} />
            </div>
        </>
    )
}

export default PromotionList

// export const actionKeys = {
//     "order_gift_giving_rules_views": {
//         router: '/marketing/promotion/list',
//         actions: [
//             "query_sc_stores_basic", "mktCampaignAggregate", "coGiftGetCampaign", "coGiftAggregateCampaign",
//         ],
//         name: 'Xem promotion',
//         group_code: 'order_gift_giving_rule',
//         group_name: 'Promotion',
//         cate_code: '',
//         cate_name: 'Quản lý đơn hàng',
//     },
//     "order_gift_giving_rules_action": {
//         router: '/marketing/promotion/list',
//         actions: [
//             "coGiftChangeActiveCampaign",
//             'coGiftEndCampaign',
//             'coGiftDeleteCampaign',
//             'coGiftChangePriorityCampaign',
//             'coExportOrderGiftCampaign',
//             'coGiftAddCampaign',
//             'query_sc_stores_basic',
//             'sme_catalog_product_tags',
//             'sme_catalog_product',
//             'scGetProductVariantLinked',
//             'coGiftGetCampaignDetail'
//         ],
//         name: 'Thao tác với tắc tặng quà',
//         group_code: 'order_gift_giving_rule',
//         group_name: 'Promotion',
//         cate_code: '',
//         cate_name: 'Quản lý đơn hàng',
//     }
// }