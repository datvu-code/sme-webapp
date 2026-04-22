import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { OrderReturnedProvider } from '../order/OrderReturnedContext';
import { OrderReturnedScriptProvider } from '../order/OrderReturnedScript';
import Create from './Create';

const CreateOrderReturned = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const titleCrumb = formatMessage({ defaultMessage: 'Tạo đơn hoàn' })
    useEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Tạo đơn hoàn' }) }])
    }, []);

    return (
        <OrderReturnedScriptProvider>
            <OrderReturnedProvider>
                <Helmet
                    titleTemplate={titleCrumb + "- UpS"}
                    defaultTitle={titleCrumb + "- UpS"}
                >
                    <meta name="description" content={titleCrumb + "- UpS"} />
                </Helmet>
                <Create />
            </OrderReturnedProvider>
        </OrderReturnedScriptProvider>
    )
}

export default CreateOrderReturned