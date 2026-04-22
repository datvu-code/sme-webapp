import { useQuery } from '@apollo/client';
import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';
import Detail from './Detail';
import { useSubheader } from '../../../../../_metronic/layout';
import query_mktFindPromotion from '../../../../../graphql/query_mktFindPromotion';
import { PromotionProvider } from '../PromotionContext';
import { PromotionScriptProvider } from '../PromotionScript';

const PromotionDetail = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const titleCrumb = formatMessage({ defaultMessage: 'Chi tiết chương trình khuyến mãi UpS' })
    const params = useParams();

    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }])
    }, []);

    const { data: promotionDetail, loading: loadingDetail } = useQuery(query_mktFindPromotion, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'cache-and-network',
        skip: !params?.id
    });


    return (
        <PromotionScriptProvider detail={{ ...(promotionDetail?.mktFindPromotion || {}), isDetail: true }}>
            <PromotionProvider>
                <Helmet
                    titleTemplate={titleCrumb + " - UpS"}
                    defaultTitle={titleCrumb + " - UpS"}
                >
                    <meta name="description" content={titleCrumb + "- UpS"} />
                </Helmet>
                <Detail detail={promotionDetail?.mktFindPromotion} loading={loadingDetail} />
            </PromotionProvider>
        </PromotionScriptProvider>
    )
}

export default PromotionDetail