import React, { memo, useMemo, useCallback, Fragment, useState } from 'react';
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { useToasts } from 'react-toast-notifications';
import { TAB_STATUS_KIOTVIET } from '../WarehouseBillsUIHelper';
import { Checkbox } from '../../../../_metronic/_partials/controls';
import _, { omit } from 'lodash';
import { useIntl } from 'react-intl';
import query_userGetListWarehouseBillSyncFulfillment from '../../../../graphql/query_userGetListWarehouseBillSyncFulfillment';
import query_userGetCountWarehouseBillSyncFulfillment from '../../../../graphql/query_userGetCountWarehouseBillSyncFulfillment';
import WarehouseBillRowKiotViet from './WarehouseBillRowKiotViet';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import mutate_userPushWarehouseBillFulfillment from '../../../../graphql/mutate_userPushWarehouseBillFulfillment';
import ModalResult from './ModalResult';
import LoadingDialog from '../../FrameImage/LoadingDialog';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';
import Select from 'react-select';
import { Button, Tab, TableBasic, ReSelectStandalone } from '@/ui/common';
import Card from '@/ui/common/Card';

const OPTION_PUSH_STATUS = [
    {
        label: 'Đã đổi trạng thái',
        value: 3
    },
    {
        label: 'Chưa đổi trạng thái',
        value: 1
    }
]

const WarehouseBillTableKiotViet = () => {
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
                fulfillment_by: { _eq: 3 }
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

    const type = useMemo(
        () => {
            try {
                return {
                    type: params?.sub_tab || 'out'
                }
            } catch (error) {
                return {}
            }
        }, [params?.sub_tab]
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
                    sme_warehouse_id_in: dataWarehouse?.smeWarehouse?.data?.map(item => item.id)?.join(',')
                }

                return {
                    sme_warehouse_id_in: params?.warehouseId
                }
            } catch (error) {
                return { sme_warehouse_id_in: dataWarehouse?.smeWarehouse?.data?.map(item => item.id)?.join(',') }
            }
        }, [params?.warehouseId, dataWarehouse]
    );

    const status = useMemo(
        () => {
            try {
                if (!params.status) return {
                    status: 'complete'
                };
                return {
                    status: params.status
                }
            } catch (error) {
                return {}
            }
        }, [params?.status]
    );

    const push_statuses = useMemo(
        () => {
            try {
                if (!!params.push_status) {
                    if (params.push_status != 1) {
                        return {
                            push_statuses: [+params?.push_status || 0]
                        };
                    } else {
                        return {
                            push_statuses: params?.sub_push_status ? [+params?.sub_push_status] : [1, 3]
                        };
                    }
                }
                return {
                    push_statuses: [0]
                }
            } catch (error) {
                return {}
            }
        }, [params?.push_status, params?.sub_push_status]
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
            ...push_statuses,
            ...status,
            ...store_id_in,
            ...sme_brand_id_in,
            ...sme_warehouse_id_in,
            ...type,
            ...search,
            ...search_fields
        }
    }, [time_field, time_gt, time_lt, protocol, push_statuses, status, store_id_in, sme_brand_id_in, sme_warehouse_id_in, type, search, search_fields])

    const { data, loading, error, refetch } = useQuery(query_userGetListWarehouseBillSyncFulfillment, {
        variables: {
            ...variables,
            limit,
            offset: (page - 1) * limit,
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataStores, loading: loadingDataStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataTotal, loading: loadingTotal, error: errorTotal } = useQuery(query_userGetCountWarehouseBillSyncFulfillment, {
        variables: variables,
        fetchPolicy: 'cache-and-network'
    });

    const [userPushWarehouseBillFulfillment, { loading: loadingUserPushWarehouseBillFulfillment }] = useMutation(mutate_userPushWarehouseBillFulfillment, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetCountWarehouseBillSyncFulfillment', 'userGetListWarehouseBillSyncFulfillment']
    })

    const { pushed_complete, pushed_error, pushed_not_yet } = useMemo(() => {
        if (!dataTotal?.userGetCountWarehouseBillSyncFulfillment?.data) return {}
        return dataTotal?.userGetCountWarehouseBillSyncFulfillment?.data
    }, [dataTotal])

    let totalRecord = (params?.push_status == 2 ? pushed_error : (params?.push_status == 1 ? pushed_complete : pushed_not_yet)) || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const bills = data?.userGetListWarehouseBillSyncFulfillment?.data ?? [];

    const isSelectAll = ids.length > 0 && bills.length > 0 && ids.filter(x => {
        return bills.some(bill => bill.id === x.id);
    })?.length === bills.length;

    const kiotVietTabs = useMemo(() => {
        return TAB_STATUS_KIOTVIET.map((_tab) => {
            const { title, status } = _tab;
            const count = status === 2 ? pushed_error : (status === 1 ? pushed_complete : pushed_not_yet) || 0;
            return {
                value: status,
                label: (
                    <>
                        <span className="tw-mr-1">{title}</span>
                        {'('}{count}{')'}
                    </>
                ),
                isActive: () => status == (params?.push_status || 0),
                onClick: () => {
                    setIds([]);
                    history.push(`/products/warehouse-bill/list?${queryString.stringify(omit({
                        ...params,
                        page: 1,
                        push_status: status,
                    }, ['sub_push_status']))}`);
                },
            };
        });
    }, [params, pushed_complete, pushed_error, pushed_not_yet, history, setIds]);

    const columns = useMemo(() => [
        ...(params?.push_status != 1 ? [{
            key: 'select',
            width: '2%',
            title: (
                <Checkbox
                    inputProps={{ 'aria-label': 'checkbox' }}
                    isSelected={isSelectAll}
                    onChange={(e) => {
                        if (isSelectAll) {
                            setIds(ids.filter(x => !bills.some(bill => bill.id === x.id)));
                        } else {
                            const tempArray = [...ids];
                            bills.forEach((_bill) => {
                                if (_bill && !ids.some(item => item.id === _bill.id)) {
                                    tempArray.push(_bill);
                                }
                            });
                            setIds(tempArray);
                        }
                    }}
                />
            ),
        }] : []),
        {
            key: 'info',
            title: formatMessage({ defaultMessage: 'Thông tin mã' }),
            width: '17%',
        },
        {
            key: 'quantity',
            title: formatMessage({ defaultMessage: 'Số lượng' }),
            width: '14%',
        },
        {
            key: 'warehouse',
            title: formatMessage({ defaultMessage: 'Thông tin kho' }),
            width: '18%',
        },
        {
            key: 'status',
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            width: '16%',
            align: 'center',
        },
        {
            key: 'time',
            title: formatMessage({ defaultMessage: 'Thời gian' }),
            width: '15%',
            align: 'left',
        },
        {
            key: 'actions',
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            width: '12%',
            align: 'center',
        },
    ], [formatMessage, isSelectAll, ids, bills]);

    const renderBody = useCallback(
        (list) => (
            <>
                {list.map((_wareHouseBill) => (
                    <WarehouseBillRowKiotViet
                        key={`warehouse-bill-${_wareHouseBill.id}`}
                        wareHouseBill={_wareHouseBill}
                        stores={dataStores?.sc_stores}
                        channels={dataStores?.op_connector_channels}
                        ids={ids}
                        setIds={setIds}
                    />
                ))}
            </>
        ),
        [ids, setIds, dataStores],
    );

    return (
        <>
            {!!dataResult && <ModalResult dataResult={dataResult} onHide={() => {
                setDataResult(null)
                setIds([])
                history.push(`/products/warehouse-bill/list?${queryString.stringify({
                    ...params,
                    page: 1,
                })}`)
            }} />}
            <LoadingDialog show={loadingUserPushWarehouseBillFulfillment || loadingDataStore || loadingTotal || loading || loadingDataWh} />
            <div
                style={{
                    borderBottomLeftRadius: 6, borderBottomRightRadius: 6, borderTopRightRadius: 6,
                    minHeight: 300
                }}
            >
                <Card isCardInline>
                    <div className="tw-flex tw-items-center tw-mb-4">
                        {+params?.push_status != 1 && (
                            <Button
                                variant="primary"
                                type="button"
                                disabled={ids?.length == 0}
                                onClick={async () => {
                                    if (ids?.length > 100) {
                                        addToast(formatMessage({ defaultMessage: 'Chỉ cho phép chọn tối đa 100 đơn' }), { appearance: 'error' });
                                        return;
                                    }
                                    const { data: dataUserPush } = await userPushWarehouseBillFulfillment({
                                        variables: {
                                            userPushWarehouseBillFulfillmentInput: {
                                                providerConnectedId: +params?.id,
                                                warehouseBillIds: ids?.map(item => +item?.id),
                                            },
                                        },
                                    });
                                    if (dataUserPush?.userPushWarehouseBillFulfillment?.success) {
                                        setDataResult({
                                            total: ids?.length,
                                            totalError: dataUserPush?.userPushWarehouseBillFulfillment?.errors?.length,
                                            errors: dataUserPush?.userPushWarehouseBillFulfillment?.errors,
                                        });
                                    } else {
                                        addToast(
                                            dataUserPush?.userPushWarehouseBillFulfillment?.message || formatMessage({ defaultMessage: 'Đẩy đơn thất bại' }),
                                            { appearance: 'error' }
                                        );
                                    }
                                }}
                            >
                                {formatMessage({ defaultMessage: "Đẩy đơn hàng loạt" })}
                            </Button>
                        )}
                        <div className="tw-ml-4 tw-text-body" style={{ fontSize: 14 }}>
                            {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                        </div>
                    </div>
                    <Tab tabs={kiotVietTabs} />
                    {params?.push_status == 1 && params?.sub_tab != 'in' && (
                        <div className="tw-mt-4" style={{ zIndex: 95 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: "Đẩy trạng thái đơn sang đã chuyển" })}
                                isClearable
                                // className="w-100 custom-select-warehouse"
                                value={OPTION_PUSH_STATUS?.find(item => item?.value == params?.sub_push_status) || null}
                                options={OPTION_PUSH_STATUS}
                                onChange={(values) => {
                                    if (!values) {
                                        history.push(
                                            `/products/warehouse-bill/list?${queryString.stringify(omit({ ...params }, ['sub_push_status']))}`
                                        );
                                        return;
                                    }
                                    history.push(
                                        `/products/warehouse-bill/list?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            sub_push_status: values.value,
                                        })}`
                                    );
                                }}
                            />
                        </div>
                    )}
                </Card>

                <TableBasic
                    columns={columns}
                    data={bills}
                    renderBody={renderBody}
                    loading={loading || loadingDataWh}
                    error={error}
                    refetch={refetch}
                    headerSticky
                    headerStickyTop={60}
                    emptyMessage={
                        params?.sub_tab != 'out'
                            ? formatMessage({ defaultMessage: 'Chưa có phiếu nhập kho' })
                            : formatMessage({ defaultMessage: 'Chưa có phiếu xuất kho' })
                    }
                    tableClassName="mb-0 product-list table-vertical-center fixed"
                    rowKey="id"
                    innerPaddingX={16}
                    pagination={
                        !error && !loading
                            ? {
                                page,
                                totalPage,
                                limit,
                                totalRecord: bills?.length,
                                count: bills.length,
                                loading,
                                basePath: '/products/warehouse-bill/list',
                            }
                            : undefined
                    }
                />
            </div>
        </>
    )
};

export default memo(WarehouseBillTableKiotViet);