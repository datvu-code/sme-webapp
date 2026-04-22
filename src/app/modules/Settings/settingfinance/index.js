import React, { useLayoutEffect, useMemo, useState } from 'react'
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet';
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { useToasts } from 'react-toast-notifications'
// import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import SettingExportBill from './SettingExportBill';
import query_getInvoiceSetting from '../../../../graphql/query_getInvoiceSetting'
import query_getFinanceOrderSetting from '../../../../graphql/query_getFinanceOrderSetting'
import { useQuery } from '@apollo/client';
import { tabs, tabs_by_sme } from './constant'
import SettingOrderFinance from './SettingOrderFinance';
import { shallowEqual, useSelector } from 'react-redux';
import SettingTradingReport from './SettingTradingReport';
import SettingVAT from './SettingVAT';
import SettingTemplate from './SettingTemplate';
import SettingFinanceOther from './SettingFinanceOther';
import SettingBKAV from './SettingBkav';
import SettingExportPMKT from './SettingExportPMKT';
import { Button, Tab } from "@/ui/common"

const SettingFinance = () => {
    const { setBreadcrumbs } = useSubheader();
    const { addToast } = useToasts()
    const { formatMessage } = useIntl()
    const location = useLocation();
    const history = useHistory()
    const params = queryString.parse(location.search.slice(1, 100000))
    const user = useSelector((state) => state.auth.user);

    const { data, loading, refetch, error } = useQuery(query_getInvoiceSetting, {
        fetchPolicy: 'cache-and-network',
        skip: params?.tab !== 'settingexportbill'
    });

    const { data: dataFinanceOrderSetting, loading: loadingGetFinanceOrder, refetch: refetchGetFinanceOrder, error: errorGetFinanceOrder } = useQuery(query_getFinanceOrderSetting, {
        fetchPolicy: 'cache-and-network',
        skip: params?.tab == 'settingexportbill'
    });

    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Cài đặt" }) }, { title: formatMessage({ defaultMessage: "Cài đặt tài chính" }) }]);
    }, []);

    const configSmeId = process.env.REACT_APP_MODE == 'PROD' ? [] : []

    const tabList = (
        (configSmeId?.includes(user?.sme_id) &&
            (!user?.is_subuser || user?.permissions?.includes('setting_partner_invoice')))
            ? tabs_by_sme
            : tabs
    ).map((_tab) => {
        const { title, key } = _tab;

        return {
            value: key,
            label: formatMessage(title),
            isActive: () => key === (params?.tab || "setingfinance"),
            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({ tab: key })}`
                );
            },
        };
    });

    return (
        <>
            <Helmet titleTemplate={formatMessage({ defaultMessage: `Cài đặt tài chính {key}` }, { key: " - UpS" })} defaultTitle={formatMessage({ defaultMessage: `Cài đặt tài chính {key}` }, { key: " - UpS" })}>
                <meta name="description" content={formatMessage({ defaultMessage: `Cài đặt tài chính {key}` }, { key: " - UpS" })} />
            </Helmet>
            {/* <Card> */}
                <div className="d-flex w-100 mt-2 mb-4" style={{ zIndex: 1 }}>
                    <div style={{ flex: 1 }}>
                        <Tab tabs={tabList} size='large'/>
                    </div>
                </div>
                {(loading || loadingGetFinanceOrder) && <div className='text-center col-6 mt-4' style={{ position: 'absolute' }} ><span className="spinner spinner-primary"></span></div>}
                {params?.tab == 'settingexportbill' && <SettingExportBill loadingInvoiceSetting={loading} dataInvoiceSetting={data?.getInvoiceSetting} />}
                {(!params?.tab || params?.tab == 'setingfinance') && <SettingOrderFinance dataFinanceOrderSetting={dataFinanceOrderSetting} loadingGetFinanceOrder={loadingGetFinanceOrder} />}
                {params?.tab == 'setingfinanceother' && <SettingFinanceOther />}
                {/* {params?.tab == 'settingTradingReport' && <SettingTradingReport />} */}
                {/* {params?.tab == 'settingVAT' && <SettingVAT />} */}
                {params?.tab == 'settingTemplate' && <SettingTemplate />}
                {params?.tab === 'settingExportPMKT' && <SettingExportPMKT />}
                {configSmeId?.includes(user?.sme_id)&& (!user?.is_subuser || user?.permissions?.includes('setting_partner_invoice')) && params?.tab == 'settingbkav' && <SettingBKAV />}
            {/* </Card> */}

            <div id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => { window.scrollTo({ letf: 0, top: document.body.scrollHeight, behavior: "smooth" }); }}>
                <span className="svg-icon"><SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={" "}></SVG>
                </span>
            </div>
        </>
    )
}

export default SettingFinance

export const actionKeys = {
    "setting_finance_view": {
        router: '/setting/setting-finance',
        actions: [
            "getInvoiceSetting",
            "getFinanceOrderSetting",
            "prvListProviderConnected",
            "cfGetListSettingPercentFee",
            "sc_stores",
            "op_connector_channels",
            "cfGetListSettingPercentVat", 
        ],
        name: 'Cài đặt tài chính',
        group_code: 'setting_finance',
        group_name: 'Cài đặt tài chính',
        cate_code: 'setting_service',
        cate_name: 'Cài đặt',
    },
    "setting_finance_action": {
        router: '/setting/setting-finance',
        actions: [
            "getInvoiceSetting",
            "loginInvoicePartner",
            "configInvoiceSetting",
            "disconnectInvoicePartner",
            "saveFinanceOrderSetting",
            "cfCreateOrUpdatePercentFee",
            "cfGeneratePercentFeeAuto",
            "createOrUpdatePercentVat"
        ],
        name: 'Cập nhật cài đặt tài chính',
        group_code: 'setting_finance',
        group_name: 'Cài đặt tài chính',
        cate_code: 'setting_service',
        cate_name: 'Cài đặt',
    }
};
