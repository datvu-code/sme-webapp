import React, { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic'
import WarningPriceChannelFilter from './WarningPriceChannelFilter'
import WarningPriceFilter from './WarningPriceFilter'
import WarningPriceTable from './WarningPriceTable'
import { TAB_WARNING_PRICE, TAB_CONFIG } from './constant'
import WarningPriceConfig from './WarningPriceConfig';
import { useLocation, useHistory } from "react-router-dom";
import queryString from 'querystring';
import LoadingDialog from '../../ProductsStore/products-list/dialog/LoadingDialog';
import { Card } from '../../../../_metronic/_partials/controls'
import { useSubheader } from '../../../../_metronic/layout'
import { useLayoutEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useIntl } from 'react-intl'
import { Tab } from '../../../../ui/common'
import useTrackingGA4 from '../../../../hooks/useTrackingGA4'

const WarningPrice = () => {
    const location = useLocation();
    const history = useHistory();
    const [loading, setLoading] = useState(false)
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    const { trackView } = useTrackingGA4('warning_price_list')
    const [dataStoreAndChannel, setDataStoreAndChannel] = useState({ sc_stores: [], op_connector_channels: [] })
    const { loading: loadingStoreAndChannel } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network',
        onCompleted: (data) => {
            const sc_stores = data?.sc_stores?.filter(s => s?.connector_channel_code == "tiktok" || s?.connector_channel_code == "shopee")
            const op_connector_channels = data?.op_connector_channels?.filter(c => c?.code == "tiktok" || c?.code == "shopee")
            setDataStoreAndChannel({ sc_stores, op_connector_channels })
        }
    });

    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Cảnh báo giá' }) }])
    }, []);

    useEffect(() => {
        if (location.pathname !== TAB_WARNING_PRICE) return
        trackView({
            page_title: 'UpS - ' + formatMessage({ defaultMessage: 'Cảnh báo vi phạm giá' }),
        })
    }, [location.pathname, trackView, formatMessage])

    const currentTab = useMemo(() => {
        return location.pathname;
    }, [location.pathname])

    const mainTabs = useMemo(() => [
        { label: formatMessage({ defaultMessage: 'Cảnh báo giá' }), value: TAB_WARNING_PRICE, isActive: (tab) => tab.value === currentTab },
        { label: formatMessage({ defaultMessage: 'Thiết lập gian hàng' }), value: TAB_CONFIG, isActive: (tab) => tab.value === currentTab },
    ], [currentTab, formatMessage])

    const handleMainTabClick = (tab) => {
        history.push(`${tab.value}?${queryString.stringify({ page: 1 })}`)
    }

    return (
        <>
            <Helmet titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Cảnh báo vi phạm giá" })} defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Cảnh báo vi phạm giá" })}>
                <meta name="description" content={'UpS - ' + formatMessage({ defaultMessage: "Cảnh báo vi phạm giá" })} />
            </Helmet>
            <LoadingDialog show={loading} />
            <Tab tabs={mainTabs} onTabClick={handleMainTabClick} className="tw-mb-4" size="large" />
            {currentTab === TAB_WARNING_PRICE && (
                <>
                    <Card style={{ padding: 16 }} className="tw-mb-4">
                        <WarningPriceChannelFilter dataStoreAndChannel={dataStoreAndChannel} />
                        <WarningPriceFilter dataStoreAndChannel={dataStoreAndChannel} loadingStoreAndChannel={loadingStoreAndChannel} setLoading={setLoading} />
                    </Card>
                    <WarningPriceTable dataStoreAndChannel={dataStoreAndChannel} />
                </>
            )}
            {currentTab === TAB_CONFIG && (
                <>
                    <Card style={{ padding: 16 }} className="tw-mb-4">
                        <WarningPriceChannelFilter dataStoreAndChannel={dataStoreAndChannel} />
                    </Card>
                    <WarningPriceConfig dataStoreAndChannel={dataStoreAndChannel} setLoading={setLoading} />
                </>
            )}
        </>
    )
}

export default WarningPrice

export const actionKeys = { // list ra đây để sau đối soát lại thôi chứ nó không được sử dụng trong prj này
    "warning_price_view": {
        router: '/marketing/warning-price-list',
        actions: ['sc_stores', 'op_connector_channels', 'mktWarningVariantAggregate', 'mktListWarningVariant', 'mktListWarningVariantPrice', 'scGetProductVariantByIds'],
        name: 'Xem cảnh báo',
        group_code: 'group_warning_price',
        group_name: 'Cảnh báo giá ',
        cate_code: 'category_warning_price_service',
        cate_name: 'Chương trình khuyến mãi'
    },
    "warning_price_config": {
        router: '/marketing/sale-list',
        actions: [
            'sc_stores', 'op_connector_channels', 'mktListWarningConfigStore', 'mktSaveWarningConfigStore', 'ScTags', 'ScGetSmeProducts'
        ],
        name: 'Thiết lập gian hàng',
        group_code: 'group_warning_price',
        group_name: 'Cảnh báo giá ',
        cate_code: 'category_warning_price_service',
        cate_name: 'Chương trình khuyến mãi'
    },
    "warning_price_update_final_price": {
        router: '/marketing/warning-price-list',
        actions: ['mktCheckMinVariantPrice'],
        name: 'Cập nhật giá cuối',
        group_code: 'group_warning_price',
        group_name: 'Cảnh báo giá ',
        cate_code: 'category_warning_price_service',
        cate_name: 'Chương trình khuyến mãi'
    }
};
