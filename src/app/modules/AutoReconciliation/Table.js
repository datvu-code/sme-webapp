import { useIntl } from 'react-intl';
import RcTable from 'rc-table';
import React, { useCallback, useMemo, useState } from 'react'
import dayjs from 'dayjs';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../_metronic/_helpers';
import { Dropdown } from 'react-bootstrap';
import Pagination from '../../../components/Pagination';
import { BOX_OVERVIEW, CIRCLE_CHECK_SVG, TABS, TRIANGLE_ALERT_SVG, TYPE_IMPORTWAREHOUSE } from './AutoReconciliationHelper';
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import query_verify_public_verify_reports from '../../../graphql/query_verify_public_verify_reports';
import { useMutation, useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import LoadingDialog from '../ProductsStore/product-new/LoadingDialog';
import mutate_vrRetryVerifyReport from '../../../graphql/mutate_vrRetryVerifyReport';
import Card from '@/ui/common/Card';
import { TableBasic } from '@/ui/common';
import DropdownWrapper from '../../../ui/common/Dropdown';

const Table = ({ dataStore, dataWarehouse }) => {
    const { formatMessage } = useIntl()
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const history = useHistory()
    const {addToast} = useToasts()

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
    }, [params.page]);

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

    const [from_date, to_date] = useMemo(() => {
        let startTime = params?.lt ? +params?.lt : dayjs().subtract(7, "day")?.startOf('day')?.unix()
        let endTime = params?.gt ? +params?.gt : dayjs().subtract(1, "day")?.startOf('day')?.unix()
        return [startTime, endTime]
    }, [params?.lt, params?.gt])

    const result = useMemo(() => {
        if (params?.result || params?.result == 0) {
            return +params?.result
        }
        return null
    }, [params?.result])

    const sme_warehouse_id = useMemo(() => {
        return +params?.warehouseId || null
    }, [params?.warehouseId])

    const source = useMemo(() => {
        if (params?.type_order) {
            let typeOrder = TABS?.find(item => item?.value == params?.type_order)
            return typeOrder?.source
        }
        return 'platform'
    }, [params?.type_order])

    const store_id = useMemo(() => {
        return params?.stores ? params?.stores?.split(',')?.map(item => +item) : null
    }, [params?.stores])

    const verify_object = useMemo(() => {
        let typeImport = params?.type_order == 2 || params?.type_order == 3 ? ['outbound', 'inbound'] : ['order_sync']
        if (params?.type_import) {
            typeImport = [TYPE_IMPORTWAREHOUSE?.find(item => item?.value == params?.type_import)?.code]
        } else if (params?.type) {
            typeImport = params?.type != 2 ? (params?.type != 4 ? [BOX_OVERVIEW?.find(item => item?.value == params?.type)?.code] : ['return_order', 'cancel_order']) : ['outbound', 'inbound']
        }
        return typeImport || null
    }, [params?.type_import, params?.type, params?.type_order])

    const whereCondition = useMemo(() => {
        return {
            from_date,
            page,
            per_page: limit,
            sme_warehouse_id,
            source,
            store_id,
            to_date,
            verify_object,
            result
        }
    }, [from_date, page, limit, sme_warehouse_id, source, store_id, to_date, verify_object, result])

    const { data: dataTable, loading: loadingDataTable } = useQuery(query_verify_public_verify_reports, {
        variables: {
            search: {
                ...whereCondition
            }
        },
        fetchPolicy: 'network-only'
    })

    const [vrRetryVerifyReport, {loading: loadingVrRetryVerifyReport}] = useMutation(mutate_vrRetryVerifyReport, {
        awaitRefetchQueries: true,
        refetchQueries: ['verify_public_verify_reports', 'verify_public_summary']
    })

    const columns = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: 'Ngày đối soát dữ liệu' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div>
                            {dayjs(record?.verify_date)?.format('DD/MM/YYYY')}
                        </div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thời gian chạy đối soát' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div>
                            {dayjs(record?.updated_at)?.format('DD/MM/YYYY HH:mm')}
                        </div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Gian hàng đối soát' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    const stores = dataStore?.stores?.map(store => ({ value: store?.id, label: store?.name, logo: store?.logoChannel }))
                    const currentStore = stores?.find(item => item?.value == record?.store_id)
                    return (
                        <div className='tw-flex tw-justify-center tw-items-center tw-gap-2'>
                            {!!currentStore?.logo && (
                                <img
                                    src={currentStore?.logo}
                                    style={{ width: 15, height: 15 }}
                                    alt=""
                                />
                            )}
                            <span>{currentStore?.label}</span>
                        </div>
                    )
                }
            },
            ((!params?.type_order || params?.type_order == 1) && (params?.type == 1 || !params?.type) ? {
                title: formatMessage({ defaultMessage: 'Đơn trên sàn TMĐT/Đơn trên  UpS' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    const platformCount = record?.total_source
                    const smeCount = record?.total_target
                    const textColor = platformCount == smeCount ? '#00db6d' : '#ff0201'
                    return (
                        <div>
                            <span>{platformCount}</span>
                            <span>/</span>
                            <span style={{ color: textColor }}>{smeCount}</span>
                        </div>
                    )
                }
            } : null),
            (params?.type == 2 || (!params?.type && [2, 3]?.includes(+params?.type_order)) ? {
                title: formatMessage({ defaultMessage: 'Hình thức' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div>
                            {record?.verify_object == 'inbound' ? formatMessage({ defaultMessage: 'Nhập kho' }) : formatMessage({ defaultMessage: "Xuất kho" })}
                        </div>
                    )
                }
            } : null),
            (params?.type == 4 && {
                title: formatMessage({ defaultMessage: 'Loại đối soát' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div>
                            {record?.verify_object == 'return_order' ? formatMessage({ defaultMessage: 'Đơn hoàn' }) : formatMessage({ defaultMessage: "Đơn hủy" })}
                        </div>
                    )
                }
            }),
            ([2, 3, 4, 5].includes(+params?.type) || (!params?.type && [2, 3]?.includes(+params?.type_order)) ? {
                title: formatMessage({ defaultMessage: 'Đơn đối soát' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div className="d-flex align-items-center justify-content-center">
                            <span>{record?.total_source}</span>
                            <div>(<span style={{ color: '#00DB6D' }}>{record?.total_passed || 0}</span> |
                                {!!record?.total_failed && <span style={{ color: '#FF0000' }}>{record?.total_failed}</span>}
                                )</div>
                        </div>
                    )
                }
            } : null),
            ([6, 7].includes(+params?.type) ? {
                title: params?.type == 6 ? formatMessage({ defaultMessage: 'Đơn quyết toán trên sàn/Đơn quyết toán trên UpS' }) : formatMessage({ defaultMessage: 'Giao dịch trên sàn/Giao dịch trên UpS' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    const platformCount = record?.total_source
                    const smeCount = record?.total_target
                    const textColor = platformCount == smeCount ? '#00db6d' : '#ff0201'
                    return (
                        <div>
                            <span>{platformCount}</span>
                            <span>/</span>
                            <span style={{ color: textColor }}>{smeCount}</span>
                        </div>
                    )
                }
            } : null),
            {
                title: formatMessage({ defaultMessage: 'Kết quả đối soát' }),
                align: 'center',
                width: 160,
                render: (record, item) => {
                    return (
                        <div>
                            {!!record?.total_failed ? TRIANGLE_ALERT_SVG : CIRCLE_CHECK_SVG}
                        </div>
                    )
                }
            },
            ([2, 3, 4, 5, 6, 7].includes(+params?.type) ||
            (!params?.type && [2, 3].includes(+params?.type_order))
                ? {
                    title: formatMessage({ defaultMessage: 'Thao tác' }),
                    align: 'center',
                    width: 160,
                    render: (record, item) => {

                        const isSameDay = item?.last_retry_at
                            ? dayjs(item.last_retry_at).isSame(dayjs(), 'day')
                            : false;

                        const options = [
                            {
                                label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                                condition: ![6, 7].includes(+params?.type),
                                onClick: () => {
                                    const createdAt = dayjs(record?.verify_date)?.unix();
                                    const url = `/auto-reconciliation/${record?.id}?created_at=${createdAt}`;
                                    window.open(url, '_blank');
                                }
                            },
                            {
                                label: params?.type == 6
                                    ? formatMessage({ defaultMessage: 'Tải lại đơn quyết toán' })
                                    : formatMessage({ defaultMessage: 'Tải lại giao dịch về ví' }),

                                condition: [6, 7].includes(+params?.type),

                                props: {
                                    disabled: isSameDay || !record?.total_failed
                                },

                                onClick: async () => {
                                    const { data } = await vrRetryVerifyReport({
                                        variables: {
                                            verify_report_id: record?.id
                                        }
                                    });

                                    if (data?.vrRetryVerifyReport?.success) {
                                        addToast('Chạy lại đối soát thành công', { appearance: 'success' });
                                    } else {
                                        addToast(
                                            data?.vrRetryVerifyReport?.message || 'Chạy lại đối soát không thành công',
                                            { appearance: 'error' }
                                        );
                                    }
                                }
                            }
                        ];

                        return (
                            <div className='tw-flex tw-items-start tw-justify-center'>
                                <DropdownWrapper
                                    toggle={formatMessage({ defaultMessage: 'Chọn' })}
                                    options={options}
                                    style={{ width: "72px" }}
                                />
                            </div>
                        );
                    }
                }
                : null)
        ]
    }, [params?.type, dataStore, params?.type_order])

    const totalRecord = dataTable?.verify_public_verify_reports?.total
    const totalPage = Math.ceil(totalRecord / limit)
    return (
        <>
            <LoadingDialog show={loadingVrRetryVerifyReport} />
            <TableBasic
                style={false ? { opacity: 0.4 } : {}}
                columns={columns}
                data={dataTable?.verify_public_verify_reports?.verify_reports}
                loading={loadingDataTable}
                headerSticky
                pagination={
                    !loadingDataTable
                        ? {
                            page,
                            totalPage,
                            loading: loadingDataTable,
                            limit,
                            totalRecord,
                            count: dataTable?.verify_public_verify_reports?.verify_reports?.length || 0,
                            basePath: "/auto-reconciliation",
                        }
                        : null
                }
            />
{/* 
            <Pagination
                page={page}
                totalPage={totalPage}
                loading={loadingDataTable}
                limit={limit}
                totalRecord={totalRecord}
                count={dataTable?.verify_public_verify_reports?.verify_reports?.length}
                basePath={'/auto-reconciliation'}
                emptyTitle={""}
            /> */}
        </>)
}

export default Table