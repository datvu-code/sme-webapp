import React, { memo, useMemo, useCallback, Fragment, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useToasts } from "react-toast-notifications";
import query_warehouse_transfers from "../../../../../graphql/query_warehouse_transfers";
import { useIntl } from "react-intl";
import { WAREHOUSE_ROUTING_TAB } from "../../ProductsUIHelpers";
import WarehouseRoutingCount from "./WarehouseRoutingCount";
import WarehouseRoutingRow from "./WarehouseRoutingRow";
import { TableBasic, Tab, Button } from "../../../../../ui/common";
import Pagination from "../../../../../components/Pagination";

const WarehouseRoutingList = ({ setNamePrint, setHtml }) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const history = useHistory();
    const { addToast } = useToasts();

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page);
            } else {
                return 1;
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit);
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value);
            } else {
                return 25;
            }
        } catch (error) {
            return 25;
        }
    }, [params.limit]);

    const status = useMemo(() => {
        try {
            let _status = params.status;
            if (_status) {
                return {
                    status: {
                        _eq: _status
                    }
                }
            } else {
                return {
                    status: {
                        _eq: "pending"
                    }
                };
            }
        } catch (error) {
            return {
                status: {
                    _eq: "pending"
                }
            };
        }
    }, [params.status]);

    const time = useMemo(() => {
        try {
            if (params?.date_search_type == 'outbound_at') {
                return {
                    warehouse_bills: {
                        processed_at: {
                            _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                            _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                        },
                        type: {
                            _eq: 'out'
                        }
                    }
                }
            }
            if (params?.date_search_type == 'inbound_at') {
                return {
                    warehouse_bills: {
                        processed_at: {
                            _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                            _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                        },
                        type: {
                            _eq: 'in'
                        }
                    }
                }
            }
            return {
                created_at: {
                    _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                    _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                }
            }
        } catch (error) {
            return {
                created_at: {
                    _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                    _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                }
            }
        }
    }, [params.gt, params.lt, params.date_search_type]);

    const warehouseIdOut = useMemo(() => {
        try {
            let _warehouseIdOut = params.warehouseIdOut;
            if (_warehouseIdOut) {
                return {
                    from_warehouse_id: {
                        _in: _warehouseIdOut?.split(',')?.map(id => +id)
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    })

    const warehouseIdIn = useMemo(() => {
        try {
            let _warehouseIdIn = params.warehouseIdIn;
            if (_warehouseIdIn) {
                return {
                    to_warehouse_id: {
                        _in: _warehouseIdIn?.split(',')?.map(id => +id)
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    })

    const warehouseBill = useMemo(() => {
        try {
            if (!params?.q) {
                return {};
            }
            if (params?.search_type == 'warehouse_bill_out') {
                return {
                    warehouse_bills: {
                        code: {
                            _ilike: `%${params?.q}%`
                        },
                        type: {
                            _eq: "out"
                        }
                    }
                }
            }
            if (params?.search_type == 'warehouse_bill_in') {
                return {
                    warehouse_bills: {
                        code: {
                            _ilike: `%${params?.q}%`
                        },
                        type: {
                            _eq: "in"
                        }
                    }
                }
            }
            return {
                code: {
                    _ilike: `%${params?.q}%`
                }
            }
        } catch (error) {
            return {};
        }
    }, [params?.search_type, params?.q])

    const brandId = useMemo(() => {
        try {
            let _brandId = params?.brands?.split(',')?.map(brand => +brand);
            if (_brandId?.length) {
                return {
                    brand_id: {
                        _in: _brandId
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params.brands]);

    const whereCondition = useMemo(() => {
        return {
            ...status,
            ...time,
            ...warehouseIdOut,
            ...warehouseIdIn,
            ...warehouseBill,
            ...brandId,
        }
    }, [status, time, warehouseIdOut, warehouseIdIn, warehouseBill, brandId]);
    const { data, loading, error, refetch } = useQuery(query_warehouse_transfers, {
        variables: {
            limit,
            offset: (page - 1) * limit,
            where: {
                ...whereCondition,
            },
        },
        fetchPolicy: "cache-and-network",
    });

    let totalRecord = data?.warehouse_transfers_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const tabs = useMemo(() => WAREHOUSE_ROUTING_TAB.map((_tab) => {
        const { label, value } = _tab;
        return {
            value: value,
            label: (
                <>
                    {label} (
                    <WarehouseRoutingCount
                        whereCondition={{
                            ...whereCondition,
                            status: {
                                _eq: value,
                            },
                        }}
                    />
                    )
                </>
            ),
            isActive: () => value == (params?.status || "pending"),
            onClick: () => {
                history.push(
                    `/products/warehouse-routing/list?${queryString.stringify({
                        ...params,
                        page: 1,
                        status: value,
                    })}`
                );
            },
        };
    }), [WAREHOUSE_ROUTING_TAB, params, whereCondition, history]);

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: "Thông tin mã" }),
            key: 'code',
            width: '20%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Số lượng" }),
            key: 'quantity',
            width: '15%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Thông tin kho" }),
            key: 'warehouse',
            width: '15%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Trạng thái điều chuyển" }),
            key: 'status',
            width: '15%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Tài khoản thao tác" }),
            key: 'creator',
            width: '15%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Thời gian" }),
            key: 'time',
            width: '15%',
            align: 'left',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
        {
            title: formatMessage({ defaultMessage: "Thao tác" }),
            key: 'action',
            width: '10%',
            align: 'center',
            onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
        },
    ], [formatMessage]);

    const renderBody = useCallback((data) => {
        return data?.map(warehouseRouting => {
            return <WarehouseRoutingRow
                key={`warehouse-routing-${warehouseRouting.id}`}
                warehouseRoutingBill={warehouseRouting}
                setNamePrint={setNamePrint}
                setHtml={setHtml}
            />
        });
    }, [setNamePrint, setHtml]);

    return (
        <div>
            <div className="d-flex w-100" style={{ marginBottom: '24px' }}>
                <div style={{ flex: 1 }} className='tw-px-4'>
                    <Tab tabs={tabs} />
                </div>
            </div>
            <TableBasic
                columns={columns}
                data={data?.warehouse_transfers || []}
                loading={loading}
                error={error}
                refetch={refetch}
                headerSticky={true}
                headerStickyTop={60}
                tableLayout="fixed"
                emptyMessage={formatMessage({ defaultMessage: "Chưa có phiếu chuyển kho" })}
                pagination={{
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: data?.warehouse_transfers?.length,
                    basePath: "/products/warehouse-routing/list",
                    isShowEmpty: false,
                }}
                renderBody={renderBody}
            />
        </div>
    );
};

export default memo(WarehouseRoutingList);
