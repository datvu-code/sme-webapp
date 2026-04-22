import React, { useLayoutEffect, useMemo } from 'react'
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import query_crmFindCustomerUnified from '../../../../../graphql/query_crmFindCustomerUnified';
import { CustomerInfoScriptProvider } from '../CustomerInfoScript';
import { CustomerInfoProvider } from '../CustomerInfoContext';
import { Helmet } from 'react-helmet';
import InnerEditCustomer from './InnerEditCustomer';


const EditCustomerInfo = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const params = useParams();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Chỉnh sửa khách hàng' }) },
        ])
    }, []);

    const { loading: loadingCrmFindCustomer, data: dataCrmFindCustomer } = useQuery(query_crmFindCustomerUnified, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: "cache-and-network"
    });

    const detail = useMemo(() => {
        return dataCrmFindCustomer?.crmFindCustomerUnified;
    }, [dataCrmFindCustomer]);

    return (
        <CustomerInfoScriptProvider>
            <CustomerInfoProvider>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Chỉnh sửa khách hàng" }) + " - UpS"}
                    defaultTitle={formatMessage({ defaultMessage: "Chỉnh sửa khách hàng" }) + " - UpS"}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Chỉnh sửa khách hàng" }) + " - UpS"} />
                </Helmet>
                <InnerEditCustomer detail={detail} loading={loadingCrmFindCustomer} idCustomer = {Number(params?.id)} />
            </CustomerInfoProvider>
        </CustomerInfoScriptProvider>
    )
}

export default EditCustomerInfo