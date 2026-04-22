import React, { useLayoutEffect } from 'react'
import { useIntl } from 'react-intl';
import { useLocation, useHistory } from "react-router-dom";
import queryString from 'querystring';
import { useSelector } from 'react-redux';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import { TABS } from './constant';
import SettingShippingFee from './SettingShippingFee/index';
import SettingService from './SettingService/index';
import { useSubheader } from '../../../../_metronic/layout';
import { Helmet } from 'react-helmet';
import _ from 'lodash';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import Tab from '../../../../ui/common/Tab';

const SettingShipping = () => {
    const { setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const user = useSelector((state) => state.auth.user);

    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Cấu hình" }) }, { title: formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) }]);
    }, []);

    const sortedTabs = _.sortBy(TABS, 'position');

    // Filter tabs based on user permissions
    const visibleTabs = sortedTabs.filter(tab => {
        if (!user?.is_subuser) return true;
        return user?.permissions?.includes(tab.authKey);
    });

    const currentTab = params?.tab || 'setting-service';

    // Redirect to first available tab if current tab is not accessible
    useLayoutEffect(() => {
        const hasQueryTab = !!params?.tab;
        const hasServicePermission =
            !user?.is_subuser || user?.permissions?.includes('group_setting_shipping_configuration_view');

        if (!hasQueryTab && !hasServicePermission && visibleTabs?.length > 0) {
            const firstAvailableTab = visibleTabs[0];
            history.replace(`${location.pathname}?${queryString.stringify({ tab: firstAvailableTab.key })}`);
        }
    }, [user, params, visibleTabs, location.pathname]);

    const handleTabClick = (key) => {
        history.push(`${location.pathname}?${queryString.stringify({ tab: key })}`);
    };

    const renderContent = () => {
        switch (currentTab) {
            case 'setting-service':
                return <SettingService />;
            case 'setting-shipping-fee':
                return <SettingShippingFee />;
            default:
                return <SettingService />;
        }
    };

    return (
        <>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"} />
            </Helmet>
            <div className="d-flex w-100 mt-2 tw-mb-4" style={{ background: "transparent", zIndex: 1, borderBottom: 'none' }}>
                <div style={{ flex: 1 }}>
                    <Tab
                        tabs={visibleTabs.map((tab) => ({
                            value: tab.key,
                            label: tab.title,
                            authKey: tab.authKey,
                            isActive: (t) => t.value === currentTab,
                        }))}
                        onTabClick={(tab) => handleTabClick(tab.value)}
                    />
                </div>
            </div>
            <Card>
                <CardBody>{renderContent()}</CardBody>
            </Card>
        </>
    )
}

export default SettingShipping