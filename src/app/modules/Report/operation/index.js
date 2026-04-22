import { useLazyQuery, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import queryString from 'querystring';
import React, { useLayoutEffect, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import { Card, CardBody, CardHeader } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_scGetOperationFulfillmentSummaryFastDelivery from "../../../../graphql/query_scGetOperationFulfillmentSummaryFastDelivery";
import query_scGetOperationFulfillmentSummarySLA from "../../../../graphql/query_scGetOperationFulfillmentSummarySLA";
import query_scGetOperationFulfillmentTracking from "../../../../graphql/query_scGetOperationFulfillmentTracking";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import FullfillmentOverview from "./components/FulfillmentOverview";
import FullfillmentDetailTable from "./components/FullfillmentDetailTable";
import GHNOperationFilter from "./components/GHNOperationFilter";
import GHNOverview from "./components/GHNOverview";
import GHNTable from "./components/GHNTable";
import OperationFilter from "./components/OperationFilter";
import SLAOverview from "./components/SLAOverview";
import SLATable from "./components/SLATable";
import CBHOverview from "./components/CBHOverview";
import CBHTable from "./components/CBHTable";
import query_scGetOperationFulfillmentSummaryRtsSlaTime from "../../../../graphql/query_scGetOperationFulfillmentSummaryRtsSlaTime";
import { CHANNEL_SHOPEE, CHANNEL_TIKTOK } from "../../../../constants";
import GHNTableByTime from "./components/GHNTableByTime";


const Operation = () => {
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()

    const { data: _dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const dataStore = useMemo(() => {
        const __ = [CHANNEL_SHOPEE, CHANNEL_TIKTOK]
        if (params?.tab == 'CBH') {
            return {
                sc_stores: (_dataStore?.sc_stores || [])?.filter(s => __.includes(s?.connector_channel_code)),
                op_connector_channels: (_dataStore?.op_connector_channels || [])?.filter(c => __.includes(c?.code))
            }
        }
        return _dataStore
    }, [_dataStore, params?.tab])
    const connector_channel_code = useMemo(() => {
        if (params?.channel) {
            return params?.channel?.split(',')
        }
        return null
    }, [params?.channel])

    const list_source = useMemo(() => {
        if (params?.source) {
            return params?.source?.split(',')
        }
        return ['platform', 'manual', 'pos', 'web']
    }, [params?.source])

    const list_store = useMemo(() => {
        if (params?.store) {
            return params?.store?.split(',')?.map(item => +item)
        }
        return null
    }, [params?.store])

    const range_time = useMemo(() => {
        if (params?.from && params?.to) {
            return [
                Number(params?.from),
                Number(params?.to),
            ]
        }
        if (params?.tab == "GHN") {
            return [
                dayjs().startOf('day').unix(),
                dayjs().endOf('day').unix(),
            ]
        }
        return [
            dayjs(dayjs().subtract(6, 'day')).startOf('day').unix(),
            dayjs().endOf('day').unix(),
        ]
    }, [params?.from, params?.to, params?.tab])

    const variables = useMemo(() => {
        return {
            filter: {
                range_time, list_source, list_store, connector_channel_code
            }
        }
    }, [range_time, list_source, list_store, connector_channel_code])

    const { data, loading } = useQuery(query_scGetOperationFulfillmentTracking, {
        variables,
        fetchPolicy: 'no-cache',
        skip: params?.tab != "overview" && !!params?.tab
    })

    const { data: dataSLA, loading: loadingSLA } = useQuery(query_scGetOperationFulfillmentSummarySLA, {
        variables,
        fetchPolicy: 'no-cache',
        skip: params?.tab != "SLA"
    })

    const { data: dataSLARtsSlaTime, loading: loadingSLARtsSlaTime } = useQuery(query_scGetOperationFulfillmentSummaryRtsSlaTime, {
        variables,
        fetchPolicy: 'no-cache',
        skip: params?.tab != "CBH"
    })

    const [getDataSLAGHN, { data: dataSLAGHN, loading: loadingDataSLAGHN }] = useLazyQuery(query_scGetOperationFulfillmentSummaryFastDelivery)

    const onSearch = () => {
        if (!connector_channel_code?.length) {
            addToast(formatMessage({ defaultMessage: "Vui lòng chọn thông tin sàn" }), { appearance: "error" })
            return;
        }
        getDataSLAGHN({
            variables: {
                filter: {
                    ...variables.filter,
                    list_source: ['platform']
                }
            },
            fetchPolicy: "no-cache"
        })
    }

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Theo dõi Fulfillment' }) },
        ])
    }, []);

    return <>
        <Helmet
            titleTemplate="Theo dõi Fulfillment - UpS"
            defaultTitle="Theo dõi Fulfillment - UpS"
        >
            <meta name="description" content="Theo dõi Fulfillment - UpS" />
        </Helmet>
        <LoadingDialog show={loading || loadingSLA || loadingDataSLAGHN || loadingSLARtsSlaTime} />
        {params?.tab == "GHN" ?
            <GHNOperationFilter
                basePath="/report/operation"
                onSearch={onSearch}
                dataStore={dataStore}
                loadingStore={loadingStore} /> :
            <>
                {params?.tab == 'CBH' && <>
                    <div className="warning__title mb-2 d-flex align-items-center text-info" style={{
                        padding: "8px",
                        background: "#3699ff3b",
                        borderRadius: "4px"
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                            <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                        </svg>
                        <div>
                            <div className="ml-2 fs-14" style={{ color: "#212121" }}>
                                {formatMessage({ defaultMessage: 'Shopee: Đơn hàng sẽ bị tính trễ nếu bạn không Chuẩn bị hàng trước hạn này' })}
                            </div>
                            <div className="ml-2 fs-14" style={{ color: "#212121" }}>
                                {formatMessage({ defaultMessage: 'Tiktok: Đơn hàng sẽ tự động bị huỷ nếu bạn không Chuẩn bị hàng trước hạn này' })}
                            </div>
                        </div>
                    </div>
                </>}
                <OperationFilter
                    basePath="/report/operation"
                    dataStore={dataStore}
                    loadingStore={loadingStore}
                />
            </>}
        {(params?.tab == 'overview' || !params?.tab) && <>
            <Card>
                <CardBody>
                    <FullfillmentOverview data={data?.scGetOperationFulfillmentTracking} />
                </CardBody>
            </Card>
            <Card>
                <CardBody>
                    <FullfillmentDetailTable data={data?.scGetOperationFulfillmentTracking} />
                </CardBody>
            </Card>
        </>}
        {params?.tab == 'SLA' && <>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Tổng quan' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <SLAOverview data={dataSLA?.scGetOperationFulfillmentSummarySLA} />
                </CardBody>
            </Card>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Báo cáo đơn còn hạn' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <SLATable type='in-time' variables={variables} title="N là hạn xử lý còn lại của đơn hàng" data={dataSLA?.scGetOperationFulfillmentSummarySLA} />
                </CardBody>
            </Card>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Báo cáo đơn hàng trễ' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <SLATable type='out-time' variables={variables} title="M là độ trễ của đơn hàng so với hạn SLA" data={dataSLA?.scGetOperationFulfillmentSummarySLA} />
                </CardBody>
            </Card>
        </>}
        {params?.tab == 'CBH' && <>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Tổng quan' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <CBHOverview data={dataSLARtsSlaTime?.scGetOperationFulfillmentSummaryRtsSlaTime} />
                </CardBody>
            </Card>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Báo cáo đơn còn hạn' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <CBHTable type='in-time' title="N là hạn xử lý còn lại của đơn hàng" data={dataSLARtsSlaTime?.scGetOperationFulfillmentSummaryRtsSlaTime} />
                </CardBody>
            </Card>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Báo cáo đơn hàng trễ' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <CBHTable type='out-time' title="M là độ trễ của đơn hàng so với hạn SLA" data={dataSLARtsSlaTime?.scGetOperationFulfillmentSummaryRtsSlaTime} />
                </CardBody>
            </Card>
        </>}
        {params?.tab == 'GHN' && <>
            <Card>
                <CardHeader>
                    <div className="d-flex justify-content-between align-items-center">
                        <p style={{ fontSize: 14 }}><strong>{formatMessage({ defaultMessage: 'Tổng quan' })}</strong></p>
                    </div>
                </CardHeader>
                <CardBody>
                    <GHNOverview data={dataSLAGHN?.scGetOperationFulfillmentSummaryFastDelivery} />
                </CardBody>
            </Card>
            <Card>

                <CardBody>
                    <GHNTableByTime data={dataSLAGHN?.scGetOperationFulfillmentSummaryFastDelivery} dataStore={dataStore} />
                </CardBody>
            </Card>
            <Card>
                <CardBody>
                    <GHNTable
                        dataStore={dataStore}
                        data={dataSLAGHN?.scGetOperationFulfillmentSummaryFastDelivery} />
                </CardBody>
            </Card>
        </>}
    </>
};

export default Operation;