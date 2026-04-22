import React, { useMemo, useState, useLayoutEffect } from 'react'
import { OPTIONS_SOURCE_ORDER } from '../../OrderUIHelpers';
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from 'react-intl';
import { useQuery } from '@apollo/client';
import query_listOrderCheckingQuantity from '../../../../../graphql/query_listOrderCheckingQuantity';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import { useSelector } from 'react-redux';
import Tab from '../../../../../ui/common/Tab';

const OrderFilterHeader = ({ setIds }) => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const history = useHistory();
    const { formatMessage } = useIntl();
    const [dialogLackOrder, setDialogLackOrder] = useState(false);
    const user = useSelector((state) => state.auth.user);

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });


    const { data: dataListOrderCheckingQuantity, loading: loadingListOrderChecking } = useQuery(query_listOrderCheckingQuantity, {
        fetchPolicy: "cache-and-network",
    });

    const listOrderCheckingQuantity = useMemo(() => {
        return dataListOrderCheckingQuantity?.listOrderCheckingQuantity?.map(item => {
            const channelDetail = dataStore?.op_connector_channels?.find(cn => cn?.code == item?.connector_channel_code)
            const storeDetail = dataStore?.sc_stores?.find(store => store?.id == item?.store_id)
            return {
                ...item,
                img: channelDetail?.logo_asset_url,
                name: storeDetail?.name,
                ref_shop_id: storeDetail?.ref_shop_id
            }
        })
    }, [dataStore, dataListOrderCheckingQuantity])

    // Filter tabs based on user permissions
    const visibleTabs = useMemo(() => {
        return OPTIONS_SOURCE_ORDER.filter(tab => {
            if (!user?.is_subuser) return true;
            return user?.permissions?.includes(tab.authKey);
        });
    }, [user]);

    // Auto redirect to first available tab if current tab is not accessible
    useLayoutEffect(() => {
        if (!user) return;
        if (visibleTabs.length === 0) return;

        // Check if current tab has permission
        let currentTab = null;
        if (location.pathname === '/orders/list') {
            const currentListSource = params?.list_source;
            currentTab = OPTIONS_SOURCE_ORDER.find(tab =>
                tab.path === '/orders/list' && tab.value === currentListSource
            );
        } else {
            currentTab = OPTIONS_SOURCE_ORDER.find(tab =>
                tab.path === location.pathname && tab.path !== '/orders/list'
            );
        }

        const hasPermission = currentTab && (!user?.is_subuser || user?.permissions?.includes(currentTab.authKey));

        // If no permission or no active tab, redirect to first available tab
        if (!hasPermission) {
            const firstAvailableTab = visibleTabs[0];
            if (firstAvailableTab.path === '/orders/list') {
                const queryParams = {
                    ...params,
                    page: 1,
                    list_source: firstAvailableTab.value
                };
                history.replace(`${firstAvailableTab.path}?${queryString.stringify(queryParams)}`);
            } else {
                history.replace(firstAvailableTab.path);
            }
        }
    }, [user, location.pathname, params, visibleTabs, history]);    

    return (
        <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
            <Tab
                size="large"
                tabs={OPTIONS_SOURCE_ORDER.map((tab) => {
                    let isTabActive;
                    if (location.pathname == tab.path) {
                        if (tab.path == '/orders/list') {
                            const currentListSource = params?.list_source || OPTIONS_SOURCE_ORDER[0].value;
                            isTabActive = currentListSource == tab.value;
                        } else {
                            isTabActive = true;
                        }
                    } else {
                        isTabActive = false;
                    }

                    return {
                        label: tab.label,
                        value: tab.value,
                        authKey: tab.authKey,
                        isActive: () => isTabActive,
                        onClick: () => {
                            setIds([]);
                            if (tab.path == '/orders/list') {
                                const queryParams = {
                                    ...params,
                                    page: 1,
                                    list_source: tab.value
                                };
                                history.push(`${tab.path}?${queryString.stringify(queryParams)}`);
                            } else {
                                history.push(tab.path);
                            }
                        },
                    };
                })}                
            />            
        </div>
    )
}

export default OrderFilterHeader