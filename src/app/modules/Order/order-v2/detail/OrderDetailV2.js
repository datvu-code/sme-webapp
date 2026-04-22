import React, { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useQuery } from '@apollo/client';
import { useParams } from 'react-router-dom';
import DetailV2 from './DetailV2';
import { useSubheader } from '../../../../../_metronic/layout/_core/MetronicSubheader';
import query_findOrderDetail from '../../../../../graphql/query_findOrderDetail';
import LoadingDialog from '../../../Products/product-new/LoadingDialog';
import { OrderV2ScriptProvider } from '../OrderV2Script';
import { OrderV2Provider } from '../OrderV2Context';
import query_findOrderDetailV2 from '../../../../../graphql/query_findOrderDetailV2';

const OrderDetailV2 = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const titleCrumb = formatMessage({ defaultMessage: 'Chi tiết đơn' })
    const params = useParams();
    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }])
    }, []);

    const { data: orderDetail, loading: loadingDetail } = useQuery(query_findOrderDetailV2, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'cache-and-network'
    });

    if (loadingDetail) return <LoadingDialog />

    return (
        <OrderV2ScriptProvider _detail={orderDetail?.findOrderDetail} isView={true}>
            <OrderV2Provider>
                <Helmet
                    titleTemplate={titleCrumb + "- UpS"}
                    defaultTitle={titleCrumb + "- UpS"}
                >
                    <meta name="description" content={titleCrumb + "- UpS"} />
                </Helmet>
                <DetailV2 orderDetail={orderDetail} loadingDetail={loadingDetail} isView={true} />
            </OrderV2Provider>
        </OrderV2ScriptProvider>
    )
}

export default OrderDetailV2