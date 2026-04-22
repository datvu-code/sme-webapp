import { useQuery } from '@apollo/client';
import queryString from "querystring";
import React, { Fragment, memo, useEffect, useMemo } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useLocation } from "react-router-dom";
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import query_crmGetCustomersUnified from '../../../../../graphql/query_crmGetCustomersUnified';
import { formatNumberToCurrency } from '../../../../../utils';
import { SEARCH_TYPE } from './FilterUnifiedCustomerInfo';
import UnifiedTagItem from './UnifiedTagItem';
import { Checkbox, TableBasic } from '@/ui/common';

// đã check
const TableUnifiedCustomerInfo = ({ ids, setIds, optionsTags, onPaginationChange }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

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

    const list_tag = useMemo(() => {
        try {
            let tags = params?.tags || null
            if (!tags) return {}
            return { list_tag: tags?.split(',')?.map(tag => +tag) }
        } catch (error) {
            return {}
        }
    }, [params?.tags]);

    const sex = useMemo(() => {
        return !!params?.sex ? {
            sex: Number(params?.sex)
        } : {}
    }, [params?.sex])

    const q = useMemo(() => {
        try {
            if (!params?.q) return {};
            return { q: params?.q }
        } catch (error) {
            return {}
        }
    }, [params?.q]);

    const searchType = useMemo(() => {
        return {
            search_type: params?.search_type || SEARCH_TYPE.UNIFIED
        }
    }, [params?.search_type])

    const has_suggest = useMemo(() => {
        if (!params?.has_suggest) return {}
        return { has_suggest: +params?.has_suggest }
    }, [params?.has_suggest])

    const searchVariables = useMemo(() => {
        return {
            ...list_tag,
            ...q,
            ...searchType,
            ...sex,
        }
    }, [list_tag, q, searchType, sex])

    const { loading: loadingCustomers, data: dataCustomers } = useQuery(query_crmGetCustomersUnified, {
        fetchPolicy: "cache-and-network",
        variables: {
            page,
            per_page: +limit,
            ...has_suggest,
            search: searchVariables
        }
    });

    const customers = useMemo(() => {
        return dataCustomers?.crmGetCustomersUnified?.customers || [];
    }, [dataCustomers?.crmGetCustomersUnified?.customers]);


    const totalRecord = dataCustomers?.crmGetCustomersUnified?.total || 0;
    const totalPage = Math.ceil(totalRecord / limit);

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return customers?.some(item => item?.id === _id?.id);
    })?.length === customers?.length;

    const columns = useMemo(() => {
        return [
            {
                title: <div className='d-flex align-items-center'>
                    <div className="mr-2">
                        <Checkbox
                            size="checkbox-md"
                            isSelected={isSelectAll}
                            onChange={() => {
                                if (isSelectAll) {
                                    setIds(ids.filter(x => {
                                        return !customers?.some(customer => customer.id === x.id);
                                    }))
                                } else {
                                    const tempArray = [...ids];
                                    (customers || []).forEach(customer => {
                                        if (customer && !ids.some(item => item.id === customer.id)) {
                                            tempArray.push(customer);
                                        }
                                    })
                                    setIds(tempArray)
                                }
                            }}
                        />
                    </div>
                    <span>{formatMessage({ defaultMessage: 'Mã khách hàng' })}</span>
                </div>,
                dataIndex: 'customer_code',
                key: 'customer_code',
                width: 200,
                fixed: 'left',
                align: 'left',
                render: (item, record) => {
                    return <div className='d-flex align-items-center'>
                        <div className='mr-2'>
                            <Checkbox
                                size="checkbox-md"
                                isSelected={ids.some(_id => _id?.id === record?.id)}
                                onChange={() => {
                                    if (ids.some((_id) => _id.id === record.id)) {
                                        setIds(prev => prev.filter((_id) => _id.id !== record.id));
                                    } else {
                                        setIds(prev => prev.concat([record]));
                                    }
                                }}
                            />
                        </div>
                        <a href={`/customer-service/customer-info/${record?.id}`} style={{ color: '#ff5629' }}>
                            {item || "--"}
                        </a>
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
                dataIndex: 'name',
                key: 'name',
                align: 'left',
                width: 200
            },
            {
                title: formatMessage({ defaultMessage: 'Số điện thoại' }),
                dataIndex: 'phone',
                key: 'phone',
                align: 'left',
                width: 180,
                render: (item, record) => {
                    return <div className='line-clamp-single' style={{ maxWidth: '300px' }}>
                        {item || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Email' }),
                dataIndex: 'email',
                key: 'email',
                align: 'left',
                width: 220,
                render: (item, record) => {
                    return <div className='line-clamp-single' style={{ maxWidth: '500px' }}>
                        {item || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tag' }),
                dataIndex: 'crmTag',
                key: 'crmTag',
                align: 'left',
                width: 300,
                render: (item, record) => {
                    return <UnifiedTagItem
                        tags={item}
                        optionsTags={optionsTags}
                        unifiedId={record?.id} />
                }
            },
            {
                title: (
                    <div className="d-inline-flex align-items-center">
                        <span>{formatMessage({ defaultMessage: 'Đơn hàng hiệu quả' })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Tổng đơn hàng hiệu quả khách hàng đã đặt không bao gồm đơn hoàn và đơn huỷ' })}
                                </Tooltip>
                            }
                        >
                            <span className="ml-2">
                                <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </OverlayTrigger>
                    </div>
                ),
                dataIndex: 'count_order',
                key: 'count_order',
                align: 'left',
                width: 170,
                render: (item, record) => {
                    return <div>{formatNumberToCurrency(item)}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Địa chỉ' }),
                dataIndex: 'address',
                key: 'address',
                align: 'left',
                width: 500,
                render: (item, record) => {
                    return <div className='line-clamp-single' style={{ maxWidth: '500px' }}>
                        {item || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Trạng thái' }),
                dataIndex: 'status',
                key: 'status',
                align: 'left',
                width: 170,
                render: (item, record) => {
                    const isChecked = item === 10;
                    return (
                        isChecked ?
                            (<span style={{ color: '#008000' }} > {formatMessage({ defaultMessage: 'Hoạt động' })}</span >
                            ) : (<span>{formatMessage({ defaultMessage: 'Không hoạt động' })}</span>)
                    );
                },
            },
            {
                title: (
                    <div className="d-inline-flex align-items-center">
                        <span>{formatMessage({ defaultMessage: 'Tổng tiền hiệu quả' })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Tổng tiền hiệu quả tương ứng với khách hàng không bao gồm tiền hoàn và tiền huỷ' })}
                                </Tooltip>
                            }
                        >
                            <span className="ml-2">
                                <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </OverlayTrigger>
                    </div>
                ),
                dataIndex: 'total_paid',
                key: 'total_paid',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{formatNumberToCurrency(item)}đ</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                dataIndex: 'id',
                key: 'id',
                width: 120,
                fixed: 'right',
                align: 'center',
                render: (item, record) => {
                    return <div className='d-flex justify-content-center align-items-center'>
                        <span
                            role='button'
                            onClick={() => window.open(`/customer-service/customer-info/${item}`, '_blank')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="mr-3 text-info bi bi-eye" viewBox="0 0 16 16">
                                <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z" />
                                <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0" />
                            </svg>
                        </span>
                        <AuthorizationWrapper keys={['customer_service_customer_info_update']}>
                            <span
                                role='button'
                                onClick={() => {
                                    window.open(`/customer-service/edit-customer-info/${item}`, '_blank')
                                }}
                            >
                                <EditIcon />
                            </span>
                        </AuthorizationWrapper>
                    </div>
                }
            },
        ]
    }, [isSelectAll, customers, ids, optionsTags, formatMessage, setIds]);

    useEffect(() => {
        if (!onPaginationChange) return;

        onPaginationChange({
            page,
            totalPage,
            limit,
            totalRecord,
            count: customers.length,
            loading: loadingCustomers,
            basePath: location.pathname,
        });
    }, [onPaginationChange, page, totalPage, limit, totalRecord, customers.length, loadingCustomers, location.pathname]);

    return (
        <Fragment>
            <TableBasic
                columns={columns}
                data={customers || []}
                loading={loadingCustomers}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có thông tin khách hàng' })}
                tableLayout="auto"
                headerSticky
                headerStickyTop={60}
                enableHorizontalScroll
            />
        </Fragment>
    )
};

export const EditIcon = ({ onClick }) => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className={"bi bi-pencil-square " + (!!onClick ? "cursor-pointer" : "")} viewBox="0 0 16 16" onClick={onClick}>
    <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
    <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
</svg>

export default memo(TableUnifiedCustomerInfo);