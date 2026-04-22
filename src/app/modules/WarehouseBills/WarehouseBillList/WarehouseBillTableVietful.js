import React, { memo, useMemo, useCallback, Fragment, useState } from 'react';
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { useToasts } from 'react-toast-notifications';
import { TAB_STATUS_KIOTVIET, TAB_STATUS_VIETFUL } from '../WarehouseBillsUIHelper';
import { Checkbox } from '@/ui/common'
import _ from 'lodash';
import { useIntl } from 'react-intl';
import ModalResult from './ModalResult';
import LoadingDialog from '../../FrameImage/LoadingDialog';
import query_userGetListPurchaseOrderSyncFulfillment from '../../../../graphql/query_userGetListPurchaseOrderSyncFulfillment';
import query_userGetCountPurchaseOrderSyncFulfillment from '../../../../graphql/query_userGetCountPurchaseOrderSyncFulfillment';
import WarehouseBillRowVietful from './WarehouseBillRowVietful';
import mutate_userPushchaseOrderFulfillment from '../../../../graphql/mutate_userPushchaseOrderFulfillment';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';
import { Button, Tab, TableBasic } from '@/ui/common';

const WarehouseBillTableVietful = () => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const history = useHistory();
    const { addToast } = useToasts();
    const [ids, setIds] = useState([])
    const [dataResult, setDataResult] = useState(null)

    const { data: dataWarehouse, loading: loadingDataWh } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'network-only',
        variables: {
            where: {
                status: { _eq: 10 },
                fulfillment_by: { _eq: 2 }
            }
        }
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

    const search_fields = useMemo(
        () => {
            try {
                if (!params?.search_type) return {
                    search_fields: ['code']
                }

                return {
                    search_fields: [params?.search_type]
                }
            } catch (err) {
                return {}
            }
        }, [params?.search_type]
    );

    const time_field = useMemo(
        () => {
            try {
                if (!params?.date_search_type) return { time_field: 'created_at' };

                return {
                    time_field: params?.date_search_type || 'created_at'
                }
            } catch (error) {
                return {}
            }
        }, [params?.date_search_type]
    );

    const time_gt = useMemo(
        () => {
            try {
                if (!params.gt) return {};

                return {
                    time_gt: params?.sub_tab != 'in' && params?.date_search_type == 'printed_date' ? params?.gt : new Date(params.gt * 1000).toISOString()
                }
            } catch (error) {
                return {}
            }
        }, [params.gt, params.sub_tab, params.date_search_type]
    );

    const time_lt = useMemo(
        () => {
            try {
                if (!params.lt) return {};

                return {
                    time_lt: params?.sub_tab != 'in' && params?.date_search_type == 'printed_date' ? params?.lt : new Date(params.lt * 1000).toISOString()
                }
            } catch (error) {
                return {}
            }
        }, [params.lt, params.sub_tab, params.date_search_type]
    );

    const search = useMemo(
        () => {
            try {
                if (!params?.q) return {}

                return {
                    search: params?.q?.trim()
                }
            } catch (err) {
                return {}
            }
        }, [params?.q]
    );

    const protocol = useMemo(
        () => {
            try {
                if (!params?.protocol) return {}

                return {
                    protocol: params?.protocol
                }
            } catch (error) {
                return {}
            }
        }, [params?.protocol]
    );

    const sme_warehouse_id_in = useMemo(
        () => {
            try {
                if (!params?.warehouseId && dataWarehouse?.smeWarehouse?.data?.length) return {
                    sme_warehouse_id_in: dataWarehouse?.smeWarehouse?.data?.map(item => item.id)
                }

                return {
                    sme_warehouse_id_in: params?.warehouseId?.split(',')?.map(item => +item)
                }
            } catch (error) {
                return { sme_warehouse_id_in: dataWarehouse?.smeWarehouse?.data?.map(item => item.id) }
            }
        }, [params?.warehouseId, dataWarehouse]
    );

    const push_status = useMemo(
        () => {
            try {
                if (!!params.push_status) return {
                    push_status: +params?.push_status || 1
                };
                return {
                    push_status: 1
                }
            } catch (error) {
                return {}
            }
        }, [params?.push_status]
    );

    const store_id_in = useMemo(
        () => {
            try {
                if (params?.store) {
                    return {
                        store_id_in: params?.store?.split(',')?.map(item => +item)
                    }
                };
                return {}
            } catch (error) {
                return {}
            }
        }, [params?.store]
    );
    const sme_brand_id_in = useMemo(() => {
        try {
            if (params?.brands) {
                return {
                    sme_brand_id_in: params?.brands?.split(',')?.map(item => +item)
                }
            };
            return {}
        } catch (error) {
            return {}
        }
    }, [params?.brands])

    const variables = useMemo(() => {
        setIds([])
        return {
            ...time_field,
            ...time_gt,
            ...time_lt,
            ...protocol,
            ...push_status,
            ...store_id_in,
            ...sme_brand_id_in,
            ...sme_warehouse_id_in,
            ...search,
            ...search_fields
        }
    }, [time_field, time_gt, time_lt, protocol, push_status, store_id_in, sme_brand_id_in, sme_warehouse_id_in, search, search_fields])

    const { data, loading, error, refetch } = useQuery(query_userGetListPurchaseOrderSyncFulfillment, {
        variables: {
            ...variables,
            limit,
            offset: (page - 1) * limit,
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataTotal, loading: loadingTotal } = useQuery(query_userGetCountPurchaseOrderSyncFulfillment, {
        variables: variables,
        fetchPolicy: 'cache-and-network'
    });

    const [userPushPurchaseOrderFulfillment, { loading: loadingUserPushPurchaseOrderFulfillment }] = useMutation(mutate_userPushchaseOrderFulfillment, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetCountPurchaseOrderSyncFulfillment', 'userGetListPurchaseOrderSyncFulfillment']
    })

    const { pushed_complete, pushed_error } = useMemo(() => {
        if (!dataTotal?.userGetCountPurchaseOrderSyncFulfillment?.data) return {}
        return dataTotal?.userGetCountPurchaseOrderSyncFulfillment?.data
    }, [dataTotal])

    let totalRecord = (params?.push_status == 2 ? pushed_error : pushed_complete) || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const bills = data?.userGetListPurchaseOrderSyncFulfillment?.data || [];

    const isSelectAll = ids.length > 0 && ids.filter(x => {
        return bills?.some(bill => bill.id === x.id);
    })?.length == bills?.length;

    const vietfulTabs = useMemo(() => {
        return TAB_STATUS_VIETFUL.map((_tab) => {
            const { title, status } = _tab;
            const count = (status == 2 ? pushed_error : pushed_complete) || 0;
            return {
                value: status,
                label: (
                    <>
                        <span className="tw-mr-1">{title}</span>
                        {"("}{count}{")"}
                    </>
                ),
                isActive: () => status == (params?.push_status || 1),
                onClick: () => {
                    setIds([]);
                    history.push(`/products/po-bill/list?${queryString.stringify({
                        ...params,
                        page: 1,
                        push_status: status,
                    })}`);
                },
            };
        });
    }, [params, pushed_complete, pushed_error, history, setIds]);

    const columns = useMemo(
        () => [
            {
                key: 'select',
                width: '3%',
                title: (
                    <Checkbox
                        isSelected={isSelectAll}
                        onChange={() => {
                            if (isSelectAll) {
                                setIds(ids.filter(x => !bills.some(bill => bill.id === x.id)));
                            } else {
                                const tempArray = [...ids];
                                bills.forEach(_bill => {
                                    if (_bill && !ids.some(item => item.id === _bill.id)) {
                                        tempArray.push(_bill);
                                    }
                                });
                                setIds(tempArray);
                            }
                        }}
                    />
                ),
            },
            {
                key: 'info',
                title: formatMessage({ defaultMessage: 'Thông tin mã' }),
                width: '15%',
            },
            {
                key: 'quantity',
                title: formatMessage({ defaultMessage: 'Số lượng' }),
                width: '10%',
            },
            {
                key: 'warehouse',
                title: formatMessage({ defaultMessage: 'Thông tin kho' }),
                width: '12%',
            },
            {
                key: 'time',
                title: formatMessage({ defaultMessage: 'Thời gian' }),
                width: '15%',
                align: 'center',
            },
            {
                key: 'actions',
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                width: '12%',
                align: 'center',
            },
        ],
        [formatMessage, isSelectAll, ids, bills],
    );

    const renderBody = useCallback(
        (list) => (
            <>
                {list.map((_wareHouseBill) => (
                    <WarehouseBillRowVietful
                        key={`warehouse-bill-${_wareHouseBill.id}`}
                        wareHouseBill={_wareHouseBill}
                        ids={ids}
                        setIds={setIds}
                        dataWarehouse={dataWarehouse}
                    />
                ))}
            </>
        ),
        [ids, setIds, dataWarehouse],
    );

    return (
        <>
            {!!dataResult && <ModalResult dataResult={dataResult} onHide={() => {
                setDataResult(null)
                setIds([])
                history.push(`/products/po-bill/list?${queryString.stringify({
                    ...params,
                    page: 1,
                })}`)
            }} />}
            <LoadingDialog show={loadingUserPushPurchaseOrderFulfillment || loadingTotal || loading || loadingDataWh} />
            <div
                style={{
                    borderBottomLeftRadius: 6, borderBottomRightRadius: 6, borderTopRightRadius: 6,
                    minHeight: 300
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
                    {params?.push_status != null && params?.push_status !== '' && +params?.push_status != 1 && (

                        <div className="tw-flex tw-items-center tw-mb-4">
                            <>
                                <Button
                                    variant="secondary"
                                    type="button"
                                    disabled={ids?.length == 0}
                                    onClick={async () => {
                                        if (ids?.length > 100) {
                                            addToast(formatMessage({ defaultMessage: 'Chỉ cho phép chọn tối đa 100 đơn' }), { appearance: 'error' });
                                            return;
                                        }
                                        const { data: dataUserPush } = await userPushPurchaseOrderFulfillment({
                                            variables: {
                                                userSyncPurchaseOrderFulfillment: {
                                                    purchaseOrderIds: ids?.map(item => +item?.id),
                                                },
                                            },
                                        });
                                        if (dataUserPush?.userPushPurchaseOrderFulfillment?.success) {
                                            setDataResult({
                                                total: ids?.length,
                                                totalError: dataUserPush?.userPushPurchaseOrderFulfillment?.errors?.length,
                                                errors: dataUserPush?.userPushPurchaseOrderFulfillment?.errors,
                                            });
                                        } else {
                                            addToast(
                                                dataUserPush?.userPushPurchaseOrderFulfillment?.message
                                                || formatMessage({ defaultMessage: 'Đẩy đơn thất bại' }),
                                                { appearance: 'error' },
                                            );
                                        }
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Đẩy phiếu hàng loạt" })}
                                </Button>
                                <div className="tw-ml-4 tw-text-body" style={{ fontSize: 14 }}>
                                    {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                                </div></>

                        </div>
                    )}

                    <Tab tabs={vietfulTabs} />
                </div>

                <TableBasic
                    columns={columns}
                    data={bills}
                    renderBody={renderBody}
                    loading={loading || loadingDataWh}
                    error={error}
                    refetch={refetch}
                    headerSticky={true}
                    emptyMessage={formatMessage({ defaultMessage: 'Chưa có phiếu nhập kho' })}
                    headerStickyTop={119}
                    tableClassName="mb-0 product-list table-vertical-center fixed"
                    rowKey="id"
                    innerPaddingX={16}
                    pagination={
                        !error && !loading
                            ? {
                                page,
                                totalPage,
                                limit,
                                totalRecord,
                                count: bills.length,
                                loading,
                                basePath: '/products/po-bill/list',
                            }
                            : undefined
                    }
                />
            </div>
        </>
    )
};

export default memo(WarehouseBillTableVietful);