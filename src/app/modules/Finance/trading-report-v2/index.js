import React, { Fragment, memo, useEffect, useLayoutEffect, useMemo } from 'react';
// import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import queryString from 'querystring';
import { useLocation, useHistory } from 'react-router-dom';
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { TABS_TRADING_REPORT } from './TradingReportHelper';
import TradingReportOverview from './trading-report-overview';
import TradingReportChannel from './trading-report-channel';
import clsx from 'clsx';
import { useSubheader } from '../../../../_metronic/layout';
import { Tab } from "@/ui/common"
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';

const TradingReportV2 = () => {
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const currentTab = params?.tab || TABS_TRADING_REPORT[0].value;

    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    const { trackSelect, trackView } = useTrackingGA4('pnl_report');

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Báo cáo lợi nhuận' }) },
        ])
    }, []);

    useEffect(() => {
        trackView({
            page_title: formatMessage({ defaultMessage: 'Báo cáo lợi nhuận' }) + ' - UpS',
        });
    }, [trackView, formatMessage]);

    const viewTradingReport = useMemo(
        () => {
            const viewActive = currentTab == 'overview'
                ? <TradingReportOverview />
                : <TradingReportChannel />

            return viewActive;
        }, [currentTab]
    );

    const tabsConfig = useMemo(() => {
        return TABS_TRADING_REPORT.map(tab => ({
            ...tab,
            isActive: () => currentTab === tab?.value,
            onClick: () => {
                trackSelect({
                    tab: tab?.value || null,
                });
                history.push(`/finance/trading-report-v2?tab=${tab?.value}`);
            }
        }));
    }, [currentTab, history]);


    return (
        <div className='tw-flex tw-flex-col tw-mt-4'>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Báo cáo lợi nhuận" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Báo cáo lợi nhuận" }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Báo cáo lợi nhuận" }) + " - UpS"} />
            </Helmet>

            <Tab
                tabs={tabsConfig}
                size='large'
            />
            {viewTradingReport}

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>{" "}
            </div>
        </div>
    )
};

export default memo(TradingReportV2);