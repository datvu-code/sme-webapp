import React, { memo, Fragment, useLayoutEffect, useState } from 'react';
import { useSubheader } from "../../../../_metronic/layout";
import _, { omit } from 'lodash';
import '../components/calendar/Calendar.css';
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import ReportManagementFilter from './components/ReportManagementFilter';
import ReportManagementTable from './components/ReportManagementTable';
import { ReportManagementUIProvider } from './ReportManagementContext';
import {useLocation, useHistory} from 'react-router-dom'
import queryString from 'querystring'
import ReportOverviewFilter from './components/ReportOverviewFilter';
import ReportOverviewLineChart from './components/ReportOverviewLineChart';
import ReportOverviewPieChart from './components/ReportOverviewPieChart';
import ReportOverviewDoughnutChart from './components/ReportOverviewDoughnutChart';
import ConfigTable from './config/ConfigTable';
import ModalConfirmClose from './dialogs/ModalConfirmClose';

export default memo(() => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const location = useLocation()
    const history = useHistory()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [isDisableButton, setIsDisableButton] = useState(false);

    useLayoutEffect(
        () => {
            if (params?.tab == 'config') {
                setBreadcrumbs([      
                    {
                        title: formatMessage({ defaultMessage: 'Báo cáo điều hành' }),
                    },                  
                    {
                        title: formatMessage({ defaultMessage: 'Cấu hình báo cáo' }),
                    },                
                ])
            } else {
                setBreadcrumbs([                        
                    {
                        title: formatMessage({ defaultMessage: 'Báo cáo điều hành' }),
                    },                
                ])
            }
        }, [params?.tab]
    );

    return (
        <Fragment>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Báo cáo điều hành' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Báo cáo điều hành' })} - UpS`}
                >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Báo cáo điều hành' })} - UpS`} />
            </Helmet>
            <ReportManagementUIProvider>
                {params?.tab == 'report' && <>
                    <ReportManagementFilter isDisableButton={isDisableButton}/>
                    <ReportManagementTable setIsDisableButton={setIsDisableButton} isDisableButton={isDisableButton}/>
                </> }
                {(params?.tab == 'overview' || !params?.tab) && <>
                    <ReportOverviewFilter />
                    <ReportOverviewLineChart />
                    <ReportOverviewPieChart />
                    <ReportOverviewDoughnutChart />
                </>}
                {params?.tab == 'config' && <>
                    <ConfigTable />
                </>}
            </ReportManagementUIProvider>
        </Fragment>
    )
})
