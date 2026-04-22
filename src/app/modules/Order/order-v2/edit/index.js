import React, { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { OrderV2Provider } from '../OrderV2Context';
import { OrderV2ScriptProvider } from '../OrderV2Script';
import EditV2 from './EditV2';
import { useQuery } from '@apollo/client';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { check_permission_edit_order_with_pack_status } from '../../OrderUIHelpers';
import LoadingDialog from '../../../Products/product-new/LoadingDialog';
import { Redirect } from "react-router-dom";
import query_findOrderDetailV2 from '../../../../../graphql/query_findOrderDetailV2';

const EditOrderV2 = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const titleCrumb = formatMessage({ defaultMessage: 'Sửa đơn' })
    const params = useParams();
    const user = useSelector(state => state.auth.user)
    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }])
    }, []);

    const { data: orderDetail, loading: loadingDetail } = useQuery(query_findOrderDetailV2, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'cache-and-network'
    });

    const hasPermission = useMemo(() => {
        if (!!user && !!orderDetail?.findOrderDetail) {
            const packStatus = orderDetail?.findOrderDetail?.logisticsPackages?.[0]?.pack_status
            if (!check_permission_edit_order_with_pack_status(user, packStatus)) {
                return -1
            }
            return 1
        }
        return 0
    }, [user, orderDetail?.findOrderDetail])
    if (loadingDetail) return <LoadingDialog />
    if (hasPermission == -1) return <Redirect to="/error/error-v1" />
    if (hasPermission == 1)
        return (
            <OrderV2ScriptProvider _detail={orderDetail?.findOrderDetail}>
                <OrderV2Provider>
                    <Helmet
                        titleTemplate={titleCrumb + "- UpS"}
                        defaultTitle={titleCrumb + "- UpS"}
                    >
                        <meta name="description" content={titleCrumb + "- UpS"} />
                    </Helmet>
                    <EditV2 orderDetail={orderDetail} loadingDetail={loadingDetail} />
                </OrderV2Provider>
            </OrderV2ScriptProvider>
        )
    return <></>
}

export default EditOrderV2