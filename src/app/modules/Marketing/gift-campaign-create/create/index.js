import React, { useLayoutEffect } from 'react'
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { GiftCampaignProvider } from '../GiftCampaignContext';
import { Helmet } from 'react-helmet';
import { GiftCampaignScriptProvider } from '../GiftCampaignScript';
import GiftCampaignCreate from './Create';
import { useLocation } from 'react-router-dom';
import queryString from 'query-string';
import query_mktFindPromotion from '../../../../../graphql/query_mktFindPromotion';
import { useQuery } from '@apollo/client';

const CreateGiftCampaign = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const isCopy = !!params?.copy;

    const { data: giftPromotionDetail, loading: loadingDetail } = useQuery(query_mktFindPromotion, {
        variables: {
            id: Number(params?.copy)
        },
        fetchPolicy: 'cache-and-network',
        skip: !params?.copy
    });

    const title = formatMessage({ defaultMessage: 'Tạo chương trình quà tặng' })

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: title,
            },
        ])
    }, []);

    return (
        <GiftCampaignScriptProvider>
            <GiftCampaignProvider>
                <Helmet
                    titleTemplate={title + ' - UpS'}
                    defaultTitle={title + ' - UpS'}
                >
                    <meta name="description" content={title + ' - UpS'} />
                </Helmet>
                <GiftCampaignCreate detail={giftPromotionDetail?.mktFindPromotion} loading={loadingDetail} isCopy={isCopy} />
            </GiftCampaignProvider>
        </GiftCampaignScriptProvider>
    )
}

export default CreateGiftCampaign