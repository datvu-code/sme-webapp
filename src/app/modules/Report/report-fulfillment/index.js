import React, { memo, useLayoutEffect, useMemo, useState } from "react";
// import FullfillmentFilter from "../components/FullfillmentFilter";
// import SLAPieChart from "../components/SLAPieChart";
// import SLALineChart from "../components/SLALineChart";
// import SLAReportTable from "../components/SLAReportTable";
import queryString from 'querystring';
import dayjs from "dayjs";
import { useQuery } from "@apollo/client";
import ReportFilterChart from "../report-overview/component/ReportFilterChart";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import ReportOverview from "./ReportOverview";
import ReporLineChart from "./ReporLineChart";
import ReportTable from "./ReportTable";
import { CardBody, Card } from "../../../../_metronic/_partials/controls";
import Pagination from "../../../../ui/common/Pagination";

const FullfillmentReport = () => {
    const params = queryString.parse(location.search.slice(1, 100000));
    const {formatMessage} = useIntl()
    const { setBreadcrumbs } = useSubheader();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Báo cáo SLA' }) },
        ])
    }, []);

    const [from, to] = useMemo(() => {
        if (params?.from && params?.to) {
            return [
                Number(params?.from),
                Number(params?.to),
            ]
        }
        return [
            dayjs(dayjs().subtract(7, 'day')).startOf('day').unix(),
            dayjs(dayjs().subtract(1, 'day')).endOf('day').unix(),
        ]
    }, [params?.from, params?.to])

    const channel_codes = useMemo(() => {
        if (params?.channel) {
            return params?.channel
        }
        return null
    }, [params?.channel])


    const sources = useMemo(() => {
        if (params?.source) {
            return params?.source
        }
        return null
    }, [params?.source])

    const store_ids = useMemo(() => {
        if (params?.store) {
            return params?.store
        }
        return null
    }, [params?.store])

    const variables = useMemo(() => {
        return {
            from, to, channel_codes, sources, store_ids
        }
    }, [from, to, channel_codes, sources, store_ids])

    const isVisible = true;
    const [pagination, setPagination] = useState(null);

    return <>
        <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Báo cáo SLA" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Báo cáo SLA" }) + " - UpS"}
            >
            <meta name="description" content={formatMessage({ defaultMessage: "Báo cáo SLA" }) + " - UpS"} />
        </Helmet>
        {/* <Flex vertical gap={20}>
            <Card className="card-filter">
                <FullfillmentFilter
                    classNameFilter={classNames('filter-report-fixed-top')}
                    baseRoute="/report/fulfillment"
                    previousDay={6}
                    showHours
                    isReport={true}
                />
            </Card>
            <Card>
                <SLAPieChart variables={variables} />
            </Card>
            <Card>
                <SLALineChart variables={variables} />
            </Card>
            <Card>
                <SLAReportTable variables={variables} />
            </Card>
        </Flex> */}
        <Card>
            <CardBody>
                <ReportFilterChart  basePath={'/report/fulfillment'} visible={isVisible} isFulfillment={true} variables={variables} />
            </CardBody>
        </Card>
        <Card>
            <CardBody>
                <ReportOverview variables={variables}/>
            </CardBody>
        </Card>
        <Card>
            <CardBody>
                <ReporLineChart variables={variables}/>
            </CardBody>
        </Card>
        <Card>
            <CardBody>
                <ReportTable variables={variables} onPaginationChange={setPagination} />
            </CardBody>
        </Card>
        {pagination && <Pagination {...pagination} />}
    </>
};

export default FullfillmentReport;