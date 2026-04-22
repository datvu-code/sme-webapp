import React from 'react';
import { Fragment, useLayoutEffect } from 'react';
import { Helmet } from "react-helmet-async";
import OrderSessionReceivedList from '../OrderSessionReceivedList';
import { useIntl } from 'react-intl';
import OrderSessionDeliveryList from '../OrderSessionDeliveryList';
import { OrderSessionHandoverProvider, useOrderSessionHandoverContext } from '../context/OrderSessionHandoverContext';
import { useSubheader } from '../../../../../_metronic/layout';
import Tab from '../../../../../ui/common/Tab';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { Button } from '../../../../../ui/common';
import { useHistory } from 'react-router-dom';

const OrderSessionHandover = () => {
    const { tab, setTab } = useOrderSessionHandoverContext();
    const history = useHistory();
    const { formatMessage } = useIntl();

    return (
        <>
            {/* Vị trí Button Tạo phiên*/}
            <div className='tw-flex tw-justify-end'>
                {tab === "receive" && (
                    <AuthorizationWrapper keys={['order_session_received_create']}>
                        <Button
                            variant="primary"
                            onClick={() => history.push('/orders/session-received/create')}
                        >
                            {formatMessage({ defaultMessage: 'Tạo phiên' })}
                        </Button>
                    </AuthorizationWrapper>
                )}
                {tab === "delivery" && (
                    <AuthorizationWrapper keys={['order_session_handover_create']}>
                        <Button
                            variant="primary"
                            onClick={() => history.push('/orders/session-delivery/create')}
                        >
                            {formatMessage({ defaultMessage: 'Tạo phiên' })}
                        </Button>
                    </AuthorizationWrapper>
                )}
            </div>
            <Tab
                className="tw-mb-3"
                size="large"
                tabs={[
                    {
                        value: 'delivery',
                        label: 'Phiên giao',
                        isActive: () => tab === 'delivery',
                        onClick: () => setTab('delivery'),
                    },
                    {
                        value: 'receive',
                        label: 'Phiên nhận',
                        isActive: () => tab === 'receive',
                        onClick: () => setTab('receive'),
                    },
                ]}
            />

            {tab === "delivery" && <OrderSessionDeliveryList />}
            {tab === "receive" && <OrderSessionReceivedList />}
        </>
    )
}


const OrderSessionHandoverWrapper = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Bàn giao đơn hàng' }) }
        ])
    }, [formatMessage, setBreadcrumbs]);

    return <Fragment>
        <Helmet
            titleTemplate={formatMessage({ defaultMessage: 'Bàn giao đơn hàng - UpS' })}
            defaultTitle={formatMessage({ defaultMessage: 'Bàn giao đơn hàng - UpS' })}
        >
            <meta
                name="description"
                content={formatMessage({ defaultMessage: 'Bàn giao đơn hàng - UpS' })}
            />
        </Helmet><OrderSessionHandoverProvider>
            <OrderSessionHandover />
        </OrderSessionHandoverProvider> </Fragment>
}
export default OrderSessionHandoverWrapper