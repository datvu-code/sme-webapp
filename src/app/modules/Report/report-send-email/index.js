import React, { memo, Fragment, useLayoutEffect } from 'react';
import { useSubheader } from "../../../../_metronic/layout";
import _ from 'lodash';
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import {useLocation} from 'react-router-dom'
import queryString from 'querystring'
import SendEmailSetting from './components/SendEmailSetting';

export default memo(() => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const location = useLocation()
    const params = queryString.parse(location.search.slice(1, 100000));

    useLayoutEffect(
        () => {
            setBreadcrumbs([                        
                {
                    title: formatMessage({ defaultMessage: 'Gửi email' }),
                },                
            ])
        }, []
    );

    return (
        <Fragment>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Gửi email' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Gửi email' })} - UpS`}
                >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Gửi email' })} - UpS`} />
            </Helmet>
            <SendEmailSetting />
            {/* <ReportManagementUIProvider>
                {params?.tab == 'report' && <>
                    <ReportManagementFilter />
                    <ReportManagementTable />
                </> }
                {params?.tab != 'report' && <>
                    <ReportOverviewFilter />
                    <ReportOverviewLineChart />
                    <ReportOverviewPieChart />
                    <ReportOverviewDoughnutChart />
                </>}
            </ReportManagementUIProvider> */}
        </Fragment>
    )
})
