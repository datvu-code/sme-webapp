import React, { memo, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { useToasts } from 'react-toast-notifications';
import _ from 'lodash';
import { useIntl } from 'react-intl';
import query_sme_purchase_orders from '../../../../../graphql/query_sme_purchase_orders';
import { TAB_STATUS_PO } from '../../WarehouseBillsUIHelper';
import { TableBasic, Tab } from '@/ui/common';
import PoBillRow from './PoBillRow';
import POBillCount from './POBillCount';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';

const PoBill = ({ dataBrand, hidePagination = false, onPaginationChange }) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const history = useHistory();
    const { addToast } = useToasts();

    const { data: dataWarehouse, loading: loadingDataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network',
        variables: {
            where: {
                fulfillment_by: {
                    _in: [4, 2, 1]
                },
                status: { _eq: 10 }
            }
        },
    });

    const page = useMemo(
        () => {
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
        }, [params.page]
    );

    const limit = useMemo(
        () => {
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
        }, [params.limit]
    );

    const create_time = useMemo(
        () => {
            try {
                if (!params.gt || !params.lt) return {};
                if (params?.date_search_type == 'completed_at') {
                    let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                        _range => (new Date(_range * 1000)).toISOString()
                    );
                    return {
                        completed_at: {
                            _gt: rangeTimeConvert[0],
                            _lt: rangeTimeConvert[1]
                        }
                    }
                }

                let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                    _range => (new Date(_range * 1000)).toISOString()
                );
                return {
                    created_at: {
                        _gt: rangeTimeConvert[0],
                        _lt: rangeTimeConvert[1]
                    }
                }
            } catch (error) {
                return {}
            }
        }, [params?.gt, params?.lt, params?.date_search_type]
    );
    
    const search = useMemo(
        () => {
            try {
                if (!params?.q) return {}

                if(params?.search_type == 'sku') {
                    return {
                        sme_purchase_order_items: {
                            variant: {
                                sku: {
                                    _ilike: `%${params?.q?.trim()}%`
                                }
                            }
                        }
                    }
                }
                if(params?.search_type == 'ir_code') {
                    return {
                        warehouse_bills: {
                            code: {
                                _ilike: `%${params?.q?.trim()}%`
                            }
                        }
                    }
                }
                return {
                    code: {
                        _ilike: `%${params?.q?.trim()}%`
                    }
                }
            } catch (err) {
                return {}
            }
        }, [params?.q, params?.search_type]
    );

    const protocol = useMemo(
        () => {
            try {
                if (!params?.protocol) return {}

                return {
                    protocol: {
                        _eq: params?.protocol
                    }
                }
            } catch (error) {
                return {}
            }
        }, [params?.protocol]
    );

    const warehouse = useMemo(
        () => {
            try {
                if (!params?.warehouseId) return;

                return {
                    warehouse_id: {
                        _eq: params?.warehouseId
                    }
                }
            } catch (error) {
                return {}
            }
        }, [params?.warehouseId]
    );

    const status = useMemo(
        () => {
            try {
                if (!params.status) return {
                    status: {
                        _eq: 'pending'
                    }
                };
                return {
                    status: {
                        _eq: params.status
                    }
                }
            } catch (error) {
                return {}
            }
        }, [params?.status]
    );

    const sme_brand_id = useMemo(() => {
        try {
            if (params?.brands) {
                return {
                    brand_id: {
                        _in: params?.brands?.split(',')?.map(item => +item)
                    }
                }
            };
            return {}
        } catch (error) {
            return {}
        }
    }, [params?.brands])

    let whereCondition = useMemo(
        () => {
            return {
                ...create_time,
                ...status,
                ...protocol,
                ...warehouse,
                ...sme_brand_id,
                ...search,
            }
        }, [create_time, status, warehouse, protocol, search, sme_brand_id]
    );

    const difCondition = useMemo(() => {
        if(params?.status == 'DIF_AFTER_IMPORT') {
            return {
                status: {
                    _eq: 'completed'
                },
                _or: [
                    { state: {_eq: 2}},
                    { state: {_eq: 3}}
                 ]
            }
        }
        return {}
    }, [params?.status])

    const { data, loading, error, refetch } = useQuery(query_sme_purchase_orders, {
        variables: {
            limit,
            offset: (page - 1) * limit,
            where: {
                ...whereCondition,
                ...difCondition
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    let totalRecord = data?.sme_purchase_orders_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);
    const orders = data?.sme_purchase_orders ?? [];

    useEffect(() => {
        if (!onPaginationChange) return;
        onPaginationChange({
            page,
            totalPage,
            limit,
            totalRecord,
            count: orders.length,
            loading,
        });
    }, [onPaginationChange, page, totalPage, limit, totalRecord, orders.length, loading]);

    const statusTabs = useMemo(() => {
        return TAB_STATUS_PO.map((_tab) => {
            const { title, status } = _tab;
            const label = status !== 'DIF_AFTER_IMPORT'
                ? <><span className="tw-mr-1">{title}</span>{"("}<POBillCount
                    whereCondition={_.omit({
                        ...whereCondition,
                        status: { _eq: status },
                    })}
                />{")"}</>
                : (
                    <div className="tw-flex tw-items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="tw-text-danger tw-mr-2" viewBox="0 0 16 16">
                            <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
                        </svg>
                        <span className="tw-mr-1">{title}</span>
                        <span>
                            {"("}<POBillCount
                                whereCondition={_.omit({
                                    ...whereCondition,
                                    status: { _eq: 'completed' },
                                    _or: [{ state: { _eq: 2 } }, { state: { _eq: 3 } }],
                                })}
                            />{")"}
                        </span>
                    </div>
                );
            return {
                value: status,
                label,
                isActive: () => status === (params?.status || 'pending'),
                onClick: () => {
                    history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, status })}`);
                },
            };
        });
    }, [params?.status, params, history, whereCondition]);

    const columns = useMemo(
        () => [
            {
                key: 'code',
                title: formatMessage({ defaultMessage: 'Mã phiếu' }),
                width: '15%',
            },
            {
                key: 'quantity',
                title: formatMessage({ defaultMessage: 'Số lượng' }),
                width: '10%',
            },
            {
                key: 'warehouse',
                title: formatMessage({ defaultMessage: 'Kho' }),
                width: '12%',
            },
            {
                key: 'protocol',
                title: formatMessage({ defaultMessage: 'Hình thức' }),
                width: '12%',
            },
            {
                key: 'time',
                title: formatMessage({ defaultMessage: 'Thời gian' }),
                width: '12%',
            },
            {
                key: 'status',
                title: formatMessage({ defaultMessage: 'Trạng thái nhập kho' }),
                width: '15%',
            },
            {
                key: 'account',
                title: formatMessage({ defaultMessage: 'Tài khoản thao tác' }),
                width: '15%',
            },
            {
                key: 'actions',
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                width: '15%',
            },
        ],
        [formatMessage],
    );

    const renderBody = useCallback(
        (list) => (
            <>
                {list.map((_wareHouseBill) => {
                    const currentBill = {
                        ..._wareHouseBill,
                        warehouse: dataWarehouse?.smeWarehouse?.data?.find(
                            (wh) => wh?.id == _wareHouseBill?.warehouse_id,
                        ),
                        brand: dataBrand?.sme_brands?.find(
                            (brand) => brand?.id == _wareHouseBill?.brand_id,
                        ),
                    };
                    return (
                        <PoBillRow
                            key={`po-bill-${_wareHouseBill.id}`}
                            poBill={currentBill}
                        />
                    );
                })}
            </>
        ),
        [dataWarehouse?.smeWarehouse?.data, dataBrand?.sme_brands],
    );

    return (
        <div
            style={{
                borderBottomLeftRadius: 6,
                borderBottomRightRadius: 6,
                borderTopRightRadius: 6,
                minHeight: 300,
            }}
        >
            <div
                className="tw-px-4 tw-pb-4"
                style={{
                    position: 'sticky',
                    top: 60,
                    zIndex: 93,
                    background: '#fff',
                    borderRadius: '8px 8px 0 0',
                }}
            >
                <Tab tabs={statusTabs} />
            </div>

            <TableBasic
                columns={columns}
                data={orders}
                renderBody={renderBody}
                loading={loading}
                error={error}
                refetch={refetch}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có phiếu đặt hàng' })}
                headerSticky
                headerStickyTop={119}
                tableClassName="mb-0 product-list table-vertical-center fixed"
                rowKey="id"
                innerPaddingX={16}
                pagination={
                    !hidePagination
                        ? {
                            page,
                            totalPage,
                            limit,
                            totalRecord,
                            count: orders.length,
                            loading,
                            basePath: '/products/po-bill/list',
                        }
                        : undefined
                }
            />
        </div>
    )
};

export default memo(PoBill);