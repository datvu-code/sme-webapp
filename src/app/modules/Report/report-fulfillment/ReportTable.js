import { useQuery } from "@apollo/client";
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useMemo, useEffect } from "react";
import { useIntl } from "react-intl";
import queryString from 'querystring';
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_report_fulfillmentDetails from "../../../../graphql/query_report_fulfillmentDetails";
import { useLocation, useHistory } from 'react-router-dom';
import { TableBasic } from '../../../../ui/common';
import "./ReportTable.css";

const ReportTable = ({ variables, onPaginationChange }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const history = useHistory()

    const { loading: loadingStores, data: dataStores } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });
    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [params?.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params.limit]);

    const { loading, data } = useQuery(query_report_fulfillmentDetails, {
        variables: {
            ...variables,
            limit,
            page
        },
        fetchPolicy: 'no-cache',
    });

    const optionsStore = useMemo(() => {
        return dataStores?.sc_stores?.map(store => ({
            value: store?.id,
            label: store?.name,
            logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
            connector_channel_code: store?.connector_channel_code
        }));
    }, [dataStores]);

    const COL_WIDTHS = { store: 200, totalProcessed: 220, totalShipped: 250, slaCount: 200, slaPercent: 200, failCount: 200, failPercent: 200 };

    const columns = useMemo(() => [
        {
            key: 'store',
            title: 'Thông tin gian hàng',
            dataIndex: 'storeId',
            width: COL_WIDTHS.store,
            render: (item, record) => {
                const store = optionsStore?.find(op => op?.value == record?.storeId);
                return (
                    <div className="d-flex justify-content-start align-items-center" style={{ maxWidth: COL_WIDTHS.store, gap: 4 }}>
                        <img src={store?.logo} style={{ width: 16, height: 16, borderRadius: 4 }} alt="" />
                        <p style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{store?.label}</p>
                    </div>
                );
            },
            align: 'left',
            fixed: true,
        },
        {
            key: 'totalProcessed',
            title: 'Tổng đơn hàng đẩy sang kho',
            dataIndex: 'totalProcessed',
            width: COL_WIDTHS.totalProcessed,
            render: (_, record) => <p style={{ margin: 0 }}>{record?.totalProcessed}</p>,
            align: 'right',
        },
        {
            key: 'totalShipped',
            title: 'Tổng đơn hàng đã giao cho ĐVVC',
            dataIndex: 'totalProcessedShipped',
            width: COL_WIDTHS.totalShipped,
            render: (_, record) => <p style={{ margin: 0 }}>{record?.totalProcessedShipped}</p>,
            align: 'right',
        },
        {
            key: 'slaCount',
            title: 'Đơn hàng đạt SLA',
            dataIndex: 'totalProcessedSuccess',
            width: COL_WIDTHS.slaCount,
            render: (_, record) => (
                <p style={{ cursor: 'pointer', color: '#ff5629', margin: 0 }} onClick={() => {
                    if (record?.totalProcessedSuccess === 0) return;
                    history.push('/orders/list');
                }}>{record?.totalProcessedSuccess}</p>
            ),
            align: 'right',
        },
        {
            key: 'slaPercent',
            title: '% đạt SLA',
            dataIndex: 'slaPercent',
            width: COL_WIDTHS.slaPercent,
            render: (_, record) => (
                <p style={{ margin: 0 }}>{Math.round(record?.totalProcessedSuccess / (record?.totalProcessedShipped || 1) * 100) || 0} %</p>
            ),
            align: 'right',
        },
        {
            key: 'failCount',
            title: 'Đơn hàng không đạt SLA',
            dataIndex: 'totalProcessedFail',
            width: COL_WIDTHS.failCount,
            render: (_, record) => (
                <p style={{ cursor: 'pointer', color: '#ff5629', margin: 0 }} onClick={() => {
                    if (record?.totalProcessedFail === 0) return;
                    history.push('/orders/list');
                }}>{record?.totalProcessedFail}</p>
            ),
            align: 'right',
        },
        {
            key: 'failPercent',
            title: '% không đạt SLA',
            dataIndex: 'failPercent',
            width: COL_WIDTHS.failPercent,
            render: (_, record) => (
                <p style={{ margin: 0 }}>{Math.round(record?.totalProcessedFail / (record?.totalProcessedShipped || 1) * 100) || 0} %</p>
            ),
            align: 'right',
        },
    ], [optionsStore, history]);

    const summary = useMemo(() => {
        return () => {
            const totalProcessed = data?.report_fulfillmentDetails
                ? data?.report_fulfillmentDetails?.totalProcessed
                : 0;

            const totalProcessedShipped = data?.report_fulfillmentDetails
                ? data?.report_fulfillmentDetails?.totalProcessedShipped
                : 0;

            const totalProcessedSuccess = data?.report_fulfillmentDetails
                ? data?.report_fulfillmentDetails?.totalProcessedSuccess
                : 0;
            const totalProcessedFail = data?.report_fulfillmentDetails
                ? data?.report_fulfillmentDetails?.totalProcessedFail
                : 0;

            const totalProcessedSuccessPercent = data?.report_fulfillmentDetails && data?.report_fulfillmentDetails?.totalProcessedShipped != 0
                ? Math.round(data?.report_fulfillmentDetails?.totalProcessedSuccess / data?.report_fulfillmentDetails?.totalProcessedShipped * 100)
                : 0;
            const totalProcessedFailPercent = data?.report_fulfillmentDetails && data?.report_fulfillmentDetails?.totalProcessedShipped != 0
                ? Math.round(data?.report_fulfillmentDetails?.totalProcessedFail / data?.report_fulfillmentDetails?.totalProcessedShipped * 100)
                : 0;
            return (
                <Table.Summary fixed="bottom" style={{ color: '#ff5629' }}>
                    <Table.Summary.Row>
                        <Table.Summary.Cell index={0} align="left"><strong>{`Tổng (${data?.report_fulfillmentDetails?.items?.length || 0} gian hàng)`}</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={1} align="right"><strong>{totalProcessed}</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={2} align="right"><strong>{totalProcessedShipped}</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={3} align="right"><strong>{totalProcessedSuccess}</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={4} align="right"><strong>{totalProcessedSuccessPercent} %</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={5} align="right"><strong>{totalProcessedFail}</strong></Table.Summary.Cell>
                        <Table.Summary.Cell index={6} align="right"><strong>{totalProcessedFailPercent} %</strong></Table.Summary.Cell>
                    </Table.Summary.Row>
                </Table.Summary>
            );
        };
    }, [data]);

    useEffect(() => {
        if (onPaginationChange) {
            if (data?.report_fulfillmentDetails) {
                onPaginationChange({
                    page,
                    totalPage: data.report_fulfillmentDetails.totalPage || 1,
                    limit,
                    totalRecord: data.report_fulfillmentDetails.totalRecord || 0,
                    count: data.report_fulfillmentDetails.items?.length || 0,
                    loading,
                    basePath: '/report/fulfillment',
                    showOptions: true,
                });
            } else {
                onPaginationChange(null);
            }
        }
    }, [data?.report_fulfillmentDetails, page, limit, loading, onPaginationChange]);

    return (
        <Fragment>
            <div className="d-flex align-items-center justify-content-between">
                <p className="mb-8" ><strong>{formatMessage({ defaultMessage: 'Số liệu chi tiết' })}</strong></p>
            </div>
            <div className="report-fulfillment-table-wrapper">
            <TableBasic
                columns={columns}
                data={data?.report_fulfillmentDetails?.items}
                loading={loading}
                error={null}
                headerSticky={true}
                headerStickyTop={60}
                tableLayout="fixed"
                enableHorizontalScroll={true}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
                summary={summary}
            />
            </div>
        </Fragment>
    )
};

export default memo(ReportTable);