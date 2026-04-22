import { useQuery } from '@apollo/client';
import React, { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';
import { useSubheader } from '../../../../../_metronic/layout';
import query_coFindReturnOrderDetail from '../../../../../graphql/query_coFindReturnOrderDetail';
import { OrderReturnedProvider } from '../order/OrderReturnedContext';
import { OrderReturnedScriptProvider } from '../order/OrderReturnedScript';
import Edit from './Edit';

// 6583
const ReturnedOrderEdit = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    // const user = useSelector(state => state.auth.user)
    const params = useParams();
    const titleCrumb = formatMessage({ defaultMessage: 'Sửa đơn hoàn' })
    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }])
    }, []);

    const { data: orderDetail, loading: loadingDetail } = useQuery(query_coFindReturnOrderDetail, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'cache-and-network'
    })
    const detail = useMemo(() => {
        return orderDetail?.coFindReturnOrderDetail;
    }, [orderDetail])


    return (
        <OrderReturnedScriptProvider detail={detail}>
            <OrderReturnedProvider type="edit">
                <Helmet
                    titleTemplate={titleCrumb + "- UpS"}
                    defaultTitle={titleCrumb + "- UpS"}
                >
                    <meta name="description" content={titleCrumb + "- UpS"} />
                </Helmet>

                <Edit detail={detail} loading={loadingDetail} />
            </OrderReturnedProvider>
        </OrderReturnedScriptProvider>
    )
}

export default ReturnedOrderEdit