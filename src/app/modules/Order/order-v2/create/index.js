import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import CreateV2 from './CreateV2';
import { OrderV2Provider } from '../OrderV2Context';
import { OrderV2ScriptProvider } from '../OrderV2Script';
import { useQuery } from '@apollo/client';
import { useLocation } from 'react-router-dom';
import query_findOrderDetailV2 from '../../../../../graphql/query_findOrderDetailV2';
import LoadingDialog from '../../../Products/product-new/LoadingDialog';
import queryString from 'query-string';

const CreateOrderV2 = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const params = queryString.parse(useLocation().search.slice(1, 100000));

    // Kiểm tra xem có phải copy mode không
    const orderId = params['ref-order-id'];

    const isAfterSale = params['is-sale'] === 'true';
    const isCopyMode = !!orderId;

    const suhbeader = useSubheader();
    if (isCopyMode) suhbeader.setTitle(formatMessage({ defaultMessage: 'Quản lý đơn hàng' }));

    // Title động dựa trên mode
    const titleCrumb = isAfterSale
        ? formatMessage({ defaultMessage: 'Tạo đơn sau bán hàng' }) :
        (isCopyMode ?
            formatMessage({ defaultMessage: 'Sao chép đơn hàng' }) :
            formatMessage({ defaultMessage: 'Tạo đơn hàng' }))

    useEffect(() => {
        setBreadcrumbs([{ title: titleCrumb }]);
        if (isCopyMode) {
            console.log('isAfterSale:', isAfterSale, '  isCopy:', isCopyMode, '   id:', orderId)
        }
    }, [titleCrumb, isCopyMode, orderId, isAfterSale]);

    // Query order detail chỉ khi ở copy mode
    const { data: orderDetail, loading: loadingDetail } = useQuery(query_findOrderDetailV2, {
        variables: { id: Number(orderId) },
        fetchPolicy: 'cache-and-network',
        skip: !isCopyMode, // Skip query nếu không phải copy mode
    });

    // Loading state chỉ áp dụng cho copy mode
    if (isCopyMode && loadingDetail) {
        return <LoadingDialog />;
    }

    return (
        <OrderV2ScriptProvider isAfterSale={isAfterSale}>
            <OrderV2Provider>
                <Helmet
                    titleTemplate={`${titleCrumb} - UpS`}
                    defaultTitle={`${titleCrumb} - UpS`}
                >
                    <meta name="description" content={`${titleCrumb} - UpS`} />
                </Helmet>
                <CreateV2
                    orderDetail={isCopyMode ? orderDetail : undefined}
                    loadingDetail={isCopyMode ? loadingDetail : undefined}
                    isCopyMode={isCopyMode}
                    isAfterSale={isAfterSale}
                />
            </OrderV2Provider>
        </OrderV2ScriptProvider>
    );

};

export default CreateOrderV2;