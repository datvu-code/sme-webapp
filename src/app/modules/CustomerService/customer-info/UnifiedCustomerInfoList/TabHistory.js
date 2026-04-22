import { useMutation, useQuery } from '@apollo/client';
import queryString from 'querystring';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from "react-router-dom";
import { Input, ReSelectStandalone, TableBasic } from '@/ui/common';
import Pagination from '@/ui/common/Pagination';
import StatusBadge from '@/ui/common/StatusBadge';
import query_crmGetMergeHistory from '../../../../../graphql/query_crmGetMergeHistory';
import query_userGetSubUsers from '../../../../../graphql/query_userGetSubUsers';
import ModalDetailCustomer from '../dialogs/ModalDetailCustomer';
import mutate_crmRetryMergeCustomerToUnified from '../../../../../graphql/mutate_crmRetryMergeCustomerToUnified';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';

const TabHistory = () => {
    return (
        <>
            <div className="tw-bg-white tw-rounded-lg tw-shadow-sm tw-p-4">
                <TabHistoryFilter />
            </div>
            <TabHistoryTable />
        </>
    )
}

const OPTION_FORMAT_VALUE = {
    AUTO: "auto",
    MANUAL: "manual",
    SPLIT: "split",
    UN_MERGE_AUTO: "un_merge_auto",
}

const MERGE_TYPE_AUTO = 'AUTO';
const MERGE_TYPE_MANUAL = 'MANUAL';
const MERGE_TYPE_SEMI_AUTO = 'SEMI_AUTO';
const UN_MERGE_TYPE_MANUAL = 'UN_MERGE_MANUAL';
const UN_MERGE_TYPE_AUTO = 'UN_MERGE_AUTO';

const OPTION_FORMAT = [
    {
        value: OPTION_FORMAT_VALUE.AUTO,
        key: [MERGE_TYPE_AUTO],
        label: <FormattedMessage defaultMessage="Gộp tự động" />
    },
    {
        value: OPTION_FORMAT_VALUE.MANUAL,
        key: [MERGE_TYPE_MANUAL],
        label: <FormattedMessage defaultMessage="Gộp thủ công" />
    },
    {
        value: OPTION_FORMAT_VALUE.SPLIT,
        key: [UN_MERGE_TYPE_AUTO],
        label: <FormattedMessage defaultMessage="Tách tự động" />
    },
    {
        value: OPTION_FORMAT_VALUE.UN_MERGE_AUTO,
        key: [UN_MERGE_TYPE_MANUAL],
        label: <FormattedMessage defaultMessage="Tách thủ công" />
    },
]

const OPTION_STATUS_VALUE = {
    SUCCESS: 1,
    FAILED: 0,
}

const OPTION_STATUS = [
    {
        value: OPTION_STATUS_VALUE.SUCCESS,
        label: <FormattedMessage defaultMessage="Thành công" />
    },
    {
        value: OPTION_STATUS_VALUE.FAILED,
        label: <FormattedMessage defaultMessage="Thất bại" />
    }
]

const TabHistoryFilter = () => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [search, setSearch] = useState('');
    const { formatMessage } = useIntl();

    useEffect(() => {
        setSearch(params?.q || '');
    }, [params?.q]);

    const mergeTypeValue = useMemo(() => {
        if (!params?.merge_type) return [];
        const values = params.merge_type.split(',').filter(Boolean);
        return OPTION_FORMAT.filter((_op) => values.some((v) => v === _op.value));
    }, [params?.merge_type]);

    const statusValue = useMemo(() => {
        if (params?.status == null || params?.status === '') return null;
        return OPTION_STATUS.find((_op) => String(_op.value) === String(params?.status)) ?? null;
    }, [params?.status]);

    const handleApplySearch = useCallback(() => {
        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, q: search || undefined })}`);
    }, [history, location.pathname, params, search]);

    return (
        <div className="tw-flex tw-items-end tw-w-full" style={{ gap: 8 }}>
            <div className="tw-flex-1 tw-min-w-0" style={{ minWidth: 200 }}>
                <Input
                    placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên khách hàng, nguồn khách hàng" })}
                    value={search ?? ''}
                    onChange={(e) => setSearch(e.target.value ?? '')}
                    onBlur={() => handleApplySearch()}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleApplySearch();
                    }}
                />
            </div>
            <div className="tw-shrink-0" style={{ width: 200, zIndex: 3 }}>
                <ReSelectStandalone
                    options={OPTION_FORMAT}
                    placeholder={formatMessage({ defaultMessage: "Chọn hình thức" })}
                    isClearable
                    isMulti
                    value={mergeTypeValue}
                    onChange={(values) => {
                        const paramsFormat = values?.length > 0
                            ? values?.map((v) => v?.value)?.join(',')
                            : undefined;
                        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, merge_type: paramsFormat })}`);
                    }}
                />
            </div>
            <div className="tw-shrink-0" style={{ width: 200, zIndex: 3 }}>
                <ReSelectStandalone
                    options={OPTION_STATUS}
                    placeholder={formatMessage({ defaultMessage: "Chọn trạng thái" })}
                    isClearable
                    value={statusValue}
                    onChange={(value) => {
                        const paramsStatus = value?.value;
                        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, status: paramsStatus })}`);
                    }}
                />
            </div>
        </div>
    )
}

const TabHistoryTable = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [show, setShow] = useState(null)
    const user = useSelector(state => state.auth.user)
    const [retryMergeCustomerToUnified, { loading: loadingRetryMergeCustomerToUnified }] = useMutation(mutate_crmRetryMergeCustomerToUnified, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetMergeHistory'],
    })
    const { data: dataSubUsers } = useQuery(query_userGetSubUsers, {
        variables: {
            page: 1,
            pageSize: 10000
        }
    })

    const subUsers = useMemo(() => {
        const _ = dataSubUsers?.userGetSubUsers?.items || []
        return [{ value: user?.id + "", label: user?.email }, ..._.map(su => ({ value: su?.id + "", label: su?.username }))]
    }, [dataSubUsers])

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

    const mergeType = useMemo(() => {
        if (!params?.merge_type) return {}
        return {
            merge_type: params?.merge_type?.split(',')?.flatMap(item => {
                return OPTION_FORMAT.find(op => op.value == item)?.key
            })
        }
    }, [params?.merge_type])

    const status = useMemo(() => {
        return !!params?.status ? { status: params?.status?.split(',')?.map(item => +item) } : {}
    }, [params?.status])

    const q = useMemo(() => {
        if (!params?.q) return {}
        return {
            q: params?.q
        }
    }, [params?.q])
    const { data, loading } = useQuery(query_crmGetMergeHistory, {
        variables: {
            page,
            per_page: +limit,
            search: {
                ...mergeType,
                ...status,
                ...q
            }
        },
        fetchPolicy: 'no-cache'
    });

    const [histories, totalRecord] = useMemo(() => {
        return [data?.crmGetMergeHistory?.histories || [], data?.crmGetMergeHistory?.total || 0];
    }, [data?.crmGetMergeHistory]);
    const totalPage = Math.ceil(totalRecord / limit);

    const onRetry = (id) => {
        retryMergeCustomerToUnified({
            variables: {
                history_id: +id,
                merge_by: user?.id
            },
            onCompleted: (data) => {
                if (data?.crmRetryMergeCustomerToUnified?.success) {
                    addToast(formatMessage({ defaultMessage: 'Xử lý thành công' }), { appearance: 'success' })
                } else {
                    addToast(formatMessage({ defaultMessage: 'Xử lý thất bại' }), { appearance: 'error' })
                }
            },
            onError: (error) => {
                addToast(formatMessage({ defaultMessage: 'Xử lý thất bại.' }), { appearance: 'error' })
            }
        })
    }
    const columns = useMemo(() => {
        return [
            {
                title: "ID",
                dataIndex: 'id',
                key: 'id',
                width: 100,
                align: 'left',
            },
            {
                title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
                dataIndex: 'toCrmCustomerUnified',
                key: 'toCrmCustomerUnified',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    let unified = null;
                    if ([MERGE_TYPE_AUTO, MERGE_TYPE_MANUAL].includes(record?.merge_type)) {
                        unified = record?.toCrmCustomerUnified
                    } else if ([UN_MERGE_TYPE_AUTO, UN_MERGE_TYPE_MANUAL].includes(record?.merge_type)) {
                        unified = record?.fromCrmCustomerUnified
                    }
                    return <div className='line-clamp-single text-info cursor-pointer'
                        style={{ maxWidth: '300px' }}
                        onClick={() => {
                            window.open(`/customer-service/customer-info/${unified?.id}`, '_blank')
                        }}>
                        {unified?.name || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Nguồn khách hàng' }),
                dataIndex: 'crmCustomer',
                key: 'crmCustomer',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div className='line-clamp-single text-info cursor-pointer' style={{ maxWidth: '300px' }}
                        onClick={() => {
                            setShow(record)
                        }}
                    >
                        {item?.name || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Hình thức' }),
                dataIndex: 'merge_type',
                key: 'merge_type',
                align: 'left',
                width: 150,
                render: (item, record) => {
                    return <div className='line-clamp-single' style={{ maxWidth: '300px' }}>
                        {OPTION_FORMAT.find(op => op.key.includes(item))?.label || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Trạng thái' }),
                dataIndex: 'status',
                key: 'status',
                align: 'left',
                width: 120,
                render: (item) => {
                    if (item == null || item === undefined) return '--';
                    if (item === OPTION_STATUS_VALUE.SUCCESS) {
                        return <StatusBadge type="success" label={formatMessage({ defaultMessage: 'Thành công' })} />;
                    }
                    if (item === OPTION_STATUS_VALUE.FAILED) {
                        return <StatusBadge type="error" label={formatMessage({ defaultMessage: 'Thất bại' })} />;
                    }
                    return '--';
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Người thực hiện' }),
                dataIndex: 'merge_by',
                key: 'merge_by',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    if (item == "SYSTEM") return <div className='line-clamp-single' style={{ maxWidth: '300px' }}>{formatMessage({ defaultMessage: 'Hệ thống' })}</div>
                    const _user = subUsers?.find(su => su?.value == item)
                    return <div className='line-clamp-single' style={{ maxWidth: '300px' }}>
                        {_user?.label || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thời gian' }),
                dataIndex: 'updated_at',
                key: 'updated_at',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                dataIndex: 'id',
                key: 'id',
                width: 120,
                align: 'left',
                render: (item, record) => {
                    if (record?.status == OPTION_STATUS_VALUE.FAILED) {
                        return <div className='d-flex justify-content-center align-items-center'>
                            <AuthorizationWrapper keys={['customer_service_merge']}>
                                <span
                                    role='button'
                                    style={{ color: "#23578c" }}
                                    onClick={() => {
                                        onRetry(record?.id)
                                    }}
                                >
                                    {formatMessage({ defaultMessage: 'Thử lại' })}
                                </span>
                            </AuthorizationWrapper>
                        </div>
                    }
                    return <></>
                }
            },
        ]
    }, [subUsers, formatMessage]);

    const handleClose = () => {
        setShow(null)
    }

    return (
        <>
            <div className="tw-mt-4 tw-mb-3 tw-bg-white tw-rounded-lg tw-shadow-sm">
                <TableBasic
                    columns={columns}
                    data={histories || []}
                    loading={loading}
                    emptyMessage={formatMessage({ defaultMessage: 'Chưa có lịch sử gộp khách hàng' })}
                    headerSticky
                    headerStickyTop={60}
                    headerRoundRadius={8}
                />
            </div>
            {histories?.length > 0 && (
                <Pagination
                    page={page}
                    totalPage={totalPage}
                    loading={loading}
                    limit={limit}
                    totalRecord={totalRecord}
                    count={histories?.length}
                    basePath={location.pathname}
                />
            )}
            {!!show && <ModalDetailCustomer show={show} handleClose={handleClose} editable={false} />}
        </>
    )
}

export default TabHistory