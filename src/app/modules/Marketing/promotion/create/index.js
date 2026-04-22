import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import Create from './Create';
import { useSubheader } from '../../../../../_metronic/layout';
import { PromotionProvider } from '../PromotionContext';
import { PromotionScriptProvider } from '../PromotionScript';
import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import query_mktFindPromotion from '../../../../../graphql/query_mktFindPromotion';

const PromotionCreate = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const titleCrumb = formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi UpS' })
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }])
    }, []);

    const { data: promotionDetail, loading: loadingDetail } = useQuery(query_mktFindPromotion, {
        variables: {
            id: Number(params?.copy)
        },
        fetchPolicy: 'cache-and-network',
        skip: !params?.copy
    });

    return (
        <PromotionScriptProvider>
            <PromotionProvider>
                <Helmet
                    titleTemplate={titleCrumb + "- UpS"}
                    defaultTitle={titleCrumb + "- UpS"}
                >
                    <meta name="description" content={titleCrumb + "- UpS"} />
                </Helmet>
                <Create loading={loadingDetail} detail={promotionDetail?.mktFindPromotion} />
            </PromotionProvider>
        </PromotionScriptProvider>
    )
}

export default PromotionCreate