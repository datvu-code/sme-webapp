import React, { useLayoutEffect } from 'react'
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { GiftCampaignProvider } from '../GiftCampaignContext';
import { Helmet } from 'react-helmet';
import { GiftCampaignScriptProvider } from '../GiftCampaignScript';
import { useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import query_mktFindPromotion from '../../../../../graphql/query_mktFindPromotion';
import GiftCampaignDetail from './Detail';


const DetailGiftCampaign = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const params = useParams();

    const { data: giftPromotionDetail, loading: loadingDetail } = useQuery(query_mktFindPromotion, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'cache-and-network',
        skip: !params?.id
    });

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Chi tiết chương trình quà tặng' }),
            },
        ])
    }, []);

    return (
        <GiftCampaignScriptProvider detail={{ ...(giftPromotionDetail?.mktFindPromotion || {}), isDetail: true }}>
            <GiftCampaignProvider>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Chi tiết chương trình quà tặng" }) + ' - UpS'}
                    defaultTitle={formatMessage({ defaultMessage: "Chi tiết chương trình quà tặng" }) + ' - UpS'}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Chi tiết chương trình quà tặng" }) + ' - UpS'} />
                </Helmet>
                <GiftCampaignDetail detail={giftPromotionDetail?.mktFindPromotion} loading={loadingDetail} />
            </GiftCampaignProvider>
        </GiftCampaignScriptProvider>
    )
}

export default DetailGiftCampaign