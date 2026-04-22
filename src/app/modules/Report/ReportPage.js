import React, { Fragment, useCallback, useState } from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import ReportOverview from "./report-overview";
import ReportUser from "./report-user";
import { TABS_MANAGEMENT, TABS_OPERATION, TABS_REPORT } from "./ReportUIHelper";
import { useHistory } from 'react-router-dom';
import ReportProduct from "./report-product";
import ReportSell from "./report-sell";
import ReportOrder from "./report-order";
import ReportEffectiveBusiness from "./report-effective-business";
import ReportProductDetail from "./report-product-detail";
import FullfillmentReport from "./report-fulfillment";
import Operation from "./operation";
import Management from "./report-managment";
import { useLocation } from 'react-router-dom'
import queryString from 'querystring';
import reportSendEmail from "./report-send-email";
import reportDetail from "./report-detail";
import ReportDashboard from "./report-dashboard";
import ReportDashboardEdit from "./report-dashboard-edit";
import Tab from "../../../ui/common/Tab";

export default function ReportPage() {
    const suhbeader = useSubheader();
    const history = useHistory();
    suhbeader.setTitle('Phân tích');
    const location = useLocation()
    const params = queryString.parse(location.search.slice(1, 100000));

    return (
        <Fragment>
            {!['/report/operation', '/report/managment', '/report/send-email', '/report/detail-template', '/report/dashboard', '/report/dashboard/edit']?.includes(location?.pathname) && (
                <div className="mb-5">
                    <Tab
                        tabs={TABS_REPORT.map(tab => ({
                            value: tab.id,
                            label: tab.tittle,
                            isActive: () => history?.location?.pathname.includes(tab.route),
                            onClick: () => {
                                history.push(tab.route);
                            },
                        }))}
                    />
                </div>
            )}
            {location?.pathname == '/report/operation' && (
                <div className="mb-5">
                    <Tab
                        tabs={TABS_OPERATION.map(tab => ({
                            value: tab.id,
                            label: tab.tittle,
                            isActive: () => params?.tab ? params?.tab == tab?.key : tab?.key == 'overview',
                            onClick: () => {
                                history.push(`/report/operation?tab=${tab?.key}`);
                            },
                        }))}
                    />
                </div>
            )}
            {location?.pathname == '/report/managment' && (
                <div className="mb-5">
                    <Tab
                        tabs={TABS_MANAGEMENT.map(tab => ({
                            value: tab.id,
                            label: tab.tittle,
                            isActive: () => params?.tab ? params?.tab == tab?.key : tab?.key == 'overview',
                            onClick: () => {
                                history.push(`/report/managment?tab=${tab?.key}`);
                            },
                        }))}
                    />
                </div>
            )}
            <Switch>
                <ContentRoute path="/report/overview" component={ReportOverview} roles={['report']} />
                <ContentRoute path="/report/product/:id" component={ReportProductDetail} roles={['report']} />
                <ContentRoute path="/report/product" component={ReportProduct} roles={['report']} />
                <ContentRoute path="/report/sell" component={ReportSell} roles={['report']} />
                <ContentRoute path="/report/user" component={ReportUser} roles={['report']} />
                <ContentRoute path="/report/order" component={ReportOrder} roles={['report']} />
                <ContentRoute path="/report/effective-business" component={ReportEffectiveBusiness} roles={['report']} />
                <ContentRoute path="/report/fulfillment" component={FullfillmentReport} roles={['report']} />
                <ContentRoute path="/report/operation" component={Operation} roles={['report_fulfillment']} />
                <ContentRoute path="/report/managment" component={Management} roles={['report_management']} />
                <ContentRoute path="/report/send-email" component={reportSendEmail} roles={['report_management_action']} />
                <ContentRoute path="/report/detail-template" component={reportDetail} roles={['report_management_config']} />
                <ContentRoute path="/report/dashboard/edit" component={ReportDashboardEdit} roles={['report_dashboard']} />
                <ContentRoute path="/report/dashboard" component={ReportDashboard} roles={['report_dashboard']} />
            </Switch>
        </Fragment>
    )
};