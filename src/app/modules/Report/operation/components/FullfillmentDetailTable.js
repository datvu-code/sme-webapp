import { useLazyQuery, useQuery } from "@apollo/client";
import React, { memo, useCallback, useMemo, useState } from "react";
import { sumBy } from "lodash";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import Table from 'rc-table';
import { TableBasic } from "../../../../../ui/common";
import "./FullfillmentDetailTable.css";

const FullfillmentDetailTable = ({ data }) => {

    const { loading: loadingStores, data: dataStores } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const storeList = useMemo(() => {
        const stores = dataStores?.sc_stores?.map(store => {
            const channel = dataStores?.op_connector_channels?.find(cn => cn?.code == store?.connector_channel_code);
            return {
                ...store,
                channel,
                value: store?.id,
                label: store?.name
            }
        })
        return stores || []
    }, [dataStores]);

    const optionsStore = useMemo(() => {
        return dataStores?.sc_stores?.map(store => ({
            value: store?.id,
            label: store?.name,
            logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
            connector_channel_code: store?.connector_channel_code
        }));
    }, [dataStores]);

    const columns = useMemo(() => {
        return [
            {
                title: 'Thông tin gian hàng',
                key: 'store',
                width: 200,
                render: (item, record) => {
                    const store = storeList?.find(op => op?.value == record?.store_id);
                    return <div className="d-flex align-items-center justify-content-start" style={{ maxWidth: 200, gap: "4px", display: "flex", alignItems: "center" }}>
                        <img src={store?.channel?.logo_asset_url} style={{ width: 16, height: 16, borderRadius: 4 }} />
                        <p ellipsis style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{store?.label}</p>
                    </div>
                },
                align: 'left',
                fixed: true
            },
            {
                title: 'Đơn đẩy sang kho',
                key: 'total_to_wms',
                width: 200,
                render: (item, record) => {
                    let total_to_wms = record?.total_to_provider_wms + record?.total_to_self_wms
                    return <div className="d-flex align-items-center justify-content-center">
                        <p style={{ color: total_to_wms != record?.total_package ? '#ff5629' : 'black', marginBottom: 0 }}>{total_to_wms}</p><p style={{ marginBottom: 0, color: 'black', marginTop: 0 }}>/{record?.total_package}</p>
                        {total_to_wms == record?.total_package && <p style={{ marginBottom: -2, marginLeft: 4, marginTop: 0 }}>
                            {/* <CheckCircleTwoTone twoToneColor="#52c41a" /> */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#52c41a" class="bi bi-check2-circle" viewBox="0 0 16 16">
                                <path d="M2.5 8a5.5 5.5 0 0 1 8.25-4.764.5.5 0 0 0 .5-.866A6.5 6.5 0 1 0 14.5 8a.5.5 0 0 0-1 0 5.5 5.5 0 1 1-11 0" />
                                <path d="M15.354 3.354a.5.5 0 0 0-.708-.708L8 9.293 5.354 6.646a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0z" />
                            </svg>
                        </p>}
                    </div>
                },
                align: 'center',
            },
            {
                title: 'Đơn quá hạn',
                key: 'total_tts_expired',
                width: 200,
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.total_tts_expired ? '#ff5629' : 'black' }} onClick={() => {
                        if (!record?.total_tts_expired) return
                    }}>{record?.total_tts_expired}</p>
                },
                align: 'center',
            },
            {
                title: 'Đơn sắp hết hạn',
                key: 'total_tts_expire_soon',
                width: 200,
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.total_tts_expire_soon ? '#ff5629' : 'black' }} onClick={() => {
                        if (!record?.total_tts_expire_soon) return
                    }}>{record?.total_tts_expire_soon}</p>
                },
                align: 'center',
            },
            {
                title: 'Đơn lỗi kho',
                key: 'total_warehouse_error',
                width: 200,
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.total_warehouse_error ? '#ff5629' : 'black' }} onClick={() => {
                        if (!record?.total_warehouse_error) return
                    }}>{record?.total_warehouse_error}</p>
                },
                align: 'center',
            },
            {
                title: 'Đơn lỗi sàn',
                key: 'total_platform_error',
                width: 200,
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.total_platform_error ? '#ff5629' : 'black' }} onClick={() => {
                        if (!record?.total_platform_error) return
                    }}>{record?.total_platform_error}</p>
                },
                align: 'center',
            },
            {
                title: 'Đơn chờ đóng gói',
                key: 'total_pending',
                width: 200,
                render: (item, record) => {
                    return <p>{record?.total_pending}</p>
                },
                align: 'center',
            },
            {
                title: 'Đơn chờ lấy hàng',
                key: 'total_packed',
                width: 200,
                render: (item, record) => {
                    return <p>{record?.total_packed}</p>
                },
                align: 'center',
            },
        ]
    }, [optionsStore]);



    const TABLE_MIN_WIDTH = 1600; // 8 cột × 200px

    return (
        <div className="d-flex fullfillment-detail-table-wrapper" style={{ flexDirection: 'column' }}>
            <div className="d-flex align-items-center justify-content-between">
                <p className="mb-8" ><strong>Số liệu chi tiết</strong></p>
            </div>
            <TableBasic
                columns={columns}
                data={data}
                headerSticky={true}
                headerStickyTop={60}
                tableLayout="fixed"
                enableHorizontalScroll={true}
                tableClassName="fullfillment-detail-table"
                summary={() => {
                    const totalOrderToProvider = data
                        ? sumBy(data, 'total_to_provider_wms')
                        : 0;

                    const totalOrderToWms = data
                        ? sumBy(data, 'total_to_self_wms')
                        : 0;

                    const totalPackages = data
                        ? sumBy(data, 'total_package')
                        : 0;
                    const totalTtsExpired = data
                        ? sumBy(data, 'total_tts_expired')
                        : 0;

                    const totalTtsExpireSoon = data
                        ? sumBy(data, 'total_tts_expire_soon')
                        : 0;
                    const totalWarehouseError = data
                        ? sumBy(data, 'total_warehouse_error')
                        : 0;
                    const totalPlatformError = data
                        ? sumBy(data, 'total_platform_error')
                        : 0;
                    const totalPending = data
                        ? sumBy(data, 'total_pending')
                        : 0;

                    const totalPacked = data
                        ? sumBy(data, 'total_packed')
                        : 0;

                    return (
                        <Table.Summary fixed="bottom">
                            <Table.Summary.Row>
                                <Table.Summary.Cell index={0} align="left">{`Tổng (${data?.length || 0} gian hàng)`}</Table.Summary.Cell>
                                <Table.Summary.Cell index={1} align="center">
                                    <div className="d-flex align-items-center justify-content-center">
                                        <span style={{ color: (totalOrderToProvider + totalOrderToWms) == totalPackages ? 'black' : '' }}>{totalOrderToProvider + totalOrderToWms}</span><span style={{ color: 'black' }}>/{totalPackages}</span>
                                        {(totalOrderToProvider + totalOrderToWms) == totalPackages && <p style={{ marginBottom: -2, marginLeft: 4, marginTop: 0 }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#52c41a" className="bi bi-check2-circle" viewBox="0 0 16 16">
                                                <path d="M2.5 8a5.5 5.5 0 0 1 8.25-4.764.5.5 0 0 0 .5-.866A6.5 6.5 0 1 0 14.5 8a.5.5 0 0 0-1 0 5.5 5.5 0 1 1-11 0" />
                                                <path d="M15.354 3.354a.5.5 0 0 0-.708-.708L8 9.293 5.354 6.646a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0z" />
                                            </svg>
                                        </p>}
                                    </div>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={2} align="center">
                                    <span style={{ cursor: 'pointer', color: !!totalTtsExpired ? '#ff5629' : 'black' }} onClick={() => {
                                        if (!totalTtsExpired) return
                                    }}>{totalTtsExpired}</span>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={3} align="center">
                                    <span style={{ cursor: 'pointer', color: !!totalTtsExpireSoon ? '#ff5629' : 'black' }} onClick={() => {
                                        if (!totalTtsExpireSoon) return
                                    }}>{totalTtsExpireSoon}</span>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={4} align="center">
                                    <span style={{ cursor: 'pointer', color: !!totalWarehouseError ? '#ff5629' : 'black' }} onClick={() => {
                                        if (!totalWarehouseError) return
                                    }}>{totalWarehouseError}</span>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={5} align="center">
                                    <span style={{ cursor: 'pointer', color: !!totalPlatformError ? '#ff5629' : 'black' }} onClick={() => {
                                        if (!totalPlatformError) return
                                    }}>{totalPlatformError}</span>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={6} align="center">
                                    <span style={{ color: 'black' }}>{totalPending}</span>
                                </Table.Summary.Cell>
                                <Table.Summary.Cell index={7} align="center">
                                    <span style={{ color: 'black' }}>{totalPacked}</span>
                                </Table.Summary.Cell>
                            </Table.Summary.Row>
                        </Table.Summary>
                    );
                }}
            />
        </div>
    )
};

export default FullfillmentDetailTable;
