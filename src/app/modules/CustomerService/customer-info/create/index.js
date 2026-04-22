import React, { useLayoutEffect } from 'react'
import InnerCreateCustomer from './InnerCreateCustomer';
import { Helmet } from 'react-helmet';
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { CustomerInfoProvider } from '../CustomerInfoContext';
import { CustomerInfoScriptProvider } from '../CustomerInfoScript';

const CreateCustomerInfo = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Tạo khách hàng' }) },
        ])
    }, []);

    return (
        <CustomerInfoScriptProvider>
            <CustomerInfoProvider>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Tạo khách hàng" }) + " - UpS"}
                    defaultTitle={formatMessage({ defaultMessage: "Tạo khách hàng" }) + " - UpS"}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Tạo khách hàng" }) + " - UpS"} />
                </Helmet>
                <InnerCreateCustomer />
            </CustomerInfoProvider>
        </CustomerInfoScriptProvider>
    );
};

export default CreateCustomerInfo