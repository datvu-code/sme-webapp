import React, { useLayoutEffect } from 'react'
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { GiftCampaignProvider } from '../GiftCampaignContext';
import { Helmet } from 'react-helmet';
import { GiftCampaignScriptProvider } from '../GiftCampaignScript';
import GiftCampaignEdit from './Edit';
import { useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import query_mktFindPromotion from '../../../../../graphql/query_mktFindPromotion';


const EditGiftCampaign = () => {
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
                title: formatMessage({ defaultMessage: 'Sửa chương trình quà tặng' }),
            },
        ])
    }, []);

    return (
        <GiftCampaignScriptProvider detail={giftPromotionDetail?.mktFindPromotion}>
            <GiftCampaignProvider>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Sửa chương trình quà tặng" }) + ' - UpS'}
                    defaultTitle={formatMessage({ defaultMessage: "Sửa chương trình quà tặng" }) + ' - UpS'}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Sửa chương trình quà tặng" }) + ' - UpS'} />
                </Helmet>
                <GiftCampaignEdit detail={giftPromotionDetail?.mktFindPromotion} loading={loadingDetail} />
            </GiftCampaignProvider>
        </GiftCampaignScriptProvider>
    )
}

export default EditGiftCampaign