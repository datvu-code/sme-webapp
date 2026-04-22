import React, { useEffect, useMemo } from "react";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { Tab } from "@/ui/common";

export const TAB_INFO = 'info';
export const TAB_HISTORY = 'history';
export const TAB_SETTING = 'setting';

export const TAB_UNIFIED_CUSTOMER_LIST = [
    {
        key: TAB_INFO,
        label: 'Thông tin khách hàng'
    },
    {
        key: TAB_HISTORY,
        label: 'Lịch sử thao tác'
    },
    {
        key: TAB_SETTING,
        label: 'Cài đặt'
    }
]

const TabUnifiedCustomerList = () => {
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    useEffect(() => {
        let tab = params?.tab || TAB_INFO;
        if (tab != params?.tab) {
            setParams(tab)
        }
    }, [params?.tab]);

    const setParams = (tab, params) => {
        const currentTab = params?.tab;
        if (tab != currentTab) {
            const _params = { tab }
            history.push(`${location.pathname}?${queryString.stringify(_params)}`);
        }
    }

    const currentTab = params?.tab || TAB_INFO;

    const tabs = useMemo(
        () =>
            TAB_UNIFIED_CUSTOMER_LIST.map((item) => ({
                value: item.key,
                label: item.label,
                isActive: () => item.key === currentTab,
            })),
        [currentTab]
    );

    return (
        <Tab
            tabs={tabs}
            size="large"
            className="tw-py-4"
            onTabClick={(tab) => {
                if (tab?.value) {
                    setParams(tab.value, params);
                }
            }}
        />
    )
}

export default TabUnifiedCustomerList