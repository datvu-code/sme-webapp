import React, { Fragment, memo, useMemo } from 'react';
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import { FormattedMessage, useIntl } from 'react-intl';
import { Dropdown, Tooltip } from 'react-bootstrap';
import { formatNumberToCurrency } from '../../../../utils';
import { useQuery } from '@apollo/client';
import query_list_cost_period from '../../../../graphql/query_list_cost_period';
import { useLocation } from 'react-router-dom';
import queryString from 'querystring';
import dayjs from 'dayjs';
import { OverlayTrigger, Popover } from 'react-bootstrap';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import _ from 'lodash';
import clsx from 'clsx';
import SVG from "react-inlinesvg";
import Pagination from '../../../../components/Pagination';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { TableBasic, DropdownWrapper } from '@/ui/common';

const CostTable = ({ onConfirmDelete, onShowUpdateCost, optionsStores, currentDateRangeTime, cfGetMetrics }) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));

    const type = useMemo(
        () => {
            if (!params.type) return {};
            let labels = cfGetMetrics?.cfGetMetrics?.data?.find(item => item?.code == params?.type)?.code
            return {
                cost_label: labels
            }
        }, [params.type, cfGetMetrics]
    );
    const search_time = useMemo(
        () => {
            try {
                if (!params.time_from || !params.time_to) {
                    if (currentDateRangeTime?.length > 0) {
                        return {
                            search_time: [
                                dayjs().subtract(30, "day").format('YYYY-MM-DD'),
                                dayjs().format('YYYY-MM-DD'),
                            ]
                        }
                    } else return {}
                };

                return {
                    search_time: [
                        dayjs.unix(params?.time_from).format('YYYY-MM-DD'),
                        dayjs.unix(params?.time_to).format('YYYY-MM-DD'),
                    ]
                }
            } catch (error) {
                return {}
            }
        }, [params?.time_from, params?.time_to, currentDateRangeTime]
    );

    let page = useMemo(() => {
        try {
            let _page = Number(params.page)
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1
        }
    }, [params.page]);

    let limit = useMemo(() => {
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
    }, [params.limit])

    const { data, loading } = useQuery(query_list_cost_period, {
        variables: {
            first: limit,
            page: page,
            ...type,
            ...search_time
        },
        fetchPolicy: 'cache-and-network',
    });

    let totalRecord = data?.list_cost_period?.paginatorInfo?.total || 0
    let totalPage = Math.ceil(totalRecord / limit);

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Tên chi phí' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: 140,
        },
        {
            title: formatMessage({ defaultMessage: 'Khoản mục chi phí' }),
            dataIndex: 'cost_label',
            key: 'cost_label',
            align: 'left',
            width: 100,
            render: (item) => {
                const label = cfGetMetrics?.cfGetMetrics?.data?.find(setting => setting?.code == item)
                return <span>{label?.label}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tổng chi phí' }),
            dataIndex: 'cost',
            key: 'cost',
            width: 80,
            align: 'center',
            render: (item) => {
                return `${formatNumberToCurrency(item)}đ`;
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Gian hàng phân bổ' }),
            dataIndex: 'method',
            key: 'method',
            width: 120,
            align: 'center',
            render: (item, record) => {
                const grpCostDaily = _.groupBy(record?.dailyCostPeriod, cost => cost?.store?.id);
                const jobDailyDone = Object.keys(grpCostDaily)?.length == record?.stores?.length;

                return <div className=''>
                    <OverlayTrigger
                        className='cursor-pointer'
                        rootClose
                        trigger="click"
                        placement="bottom"
                        overlay={<Popover className='mt-2' style={{ minWidth: 350 }}>
                            <Popover.Content>
                                {jobDailyDone && Object.keys(grpCostDaily)?.map((key, idx) => {
                                    const costDaily = grpCostDaily[key][0];
                                    const isErrStore = !optionsStores?.some(store => store?.id == key);

                                    return (
                                        <div className="">
                                            <div className={clsx('d-flex justify-content-between align-items-center', Object.keys(grpCostDaily)?.length - 1 != idx && 'mb-4')}>
                                                <div className='d-flex align-items-center'>
                                                    <img
                                                        src={toAbsoluteUrl(`/media/logo_${costDaily?.connector_channel_code}.png`)}
                                                        style={{ width: 20, height: 20, objectFit: "contain" }}
                                                    />
                                                    <span className='fs-14 ml-2'>{costDaily?.store?.name}</span>
                                                    {isErrStore && <span className='ml-2' style={{ position: 'relative', top: -3 }}>
                                                        <OverlayTrigger
                                                            overlay={
                                                                <Tooltip>
                                                                    <FormattedMessage defaultMessage="Gian hàng đã bị ngắt kết nối" />
                                                                </Tooltip>
                                                            }
                                                        >
                                                            <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
                                                        </OverlayTrigger>
                                                    </span>}
                                                </div>
                                                <span className='fs-14'>
                                                    {formatNumberToCurrency(_.sum(grpCostDaily[key]?.map(item => item?.cost)).toFixed())}đ
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                                {!jobDailyDone && <div className='d-flex justify-content-center align-items-center my-4'>
                                    <span className="spinner spinner-primary" style={{ position: 'relative', right: 10 }} />
                                </div>}
                            </Popover.Content>
                        </Popover>}
                    >
                        <span className='cursor-pointer text-primary'>
                            {formatMessage({ defaultMessage: '{count} gian hàng' }, { count: record?.stores?.length })}
                        </span>
                    </OverlayTrigger>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Cách phân bổ' }),
            dataIndex: 'method',
            key: 'method',
            width: 120,
            align: 'left',
            render: (item) => {
                return <span>{item == 1 ? formatMessage({ defaultMessage: 'Phân bổ theo gian hàng' }) : formatMessage({ defaultMessage: 'Phân bổ theo đơn hàng' })}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian phân bổ' }),
            dataIndex: 'time_from',
            key: 'time_from',
            width: 110,
            align: 'center',
            render: (_item, record) => {
                return <div className='d-flex flex-column'>
                    <span className='mb-2'>
                        {dayjs(record?.time_from).format('DD-MM-YYYY')}
                    </span>
                    <span>
                        {dayjs(record?.time_to).format('DD-MM-YYYY')}
                    </span>
                </div>
            }
        },
        {
        title: formatMessage({ defaultMessage: 'Thao tác' }),
        dataIndex: 'id',
        key: 'id',
        width: 90,
        align: 'center',
        render: (_item, record) => {
            return (
            <AuthorizationWrapper keys={['finance_cost_period_crud']}>
                <DropdownWrapper
                    toggle={formatMessage({ defaultMessage: 'Chọn' })}
                    // style={{ width: 64 }}
                    variant="default"
                    // style={{ width: 'fit-content' }}
                    // size="small"
                    // drop="down"
                    // toggleProps={{
                    //     className: "btn-outline-secondary"
                    // }}
                    options={[
                        {
                            label: formatMessage({ defaultMessage: 'Sửa' }),
                            className: "mb-1 d-flex",
                            onClick: () => onShowUpdateCost(record)
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                            className: "mb-1 d-flex",
                            onClick: () => onShowUpdateCost(record, 'clone')
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Xóa' }),
                            className: "mb-1 d-flex",
                            onClick: () => onConfirmDelete(record?.id)
                        }
                    ]}
                />
            </AuthorizationWrapper>
            );
        }
        }
    ];
    console.log(data?.list_cost_period?.data)
    return (
        <Fragment>
            <TableBasic
                columns={columns}
                data={data?.list_cost_period?.data || []}
                loading={loading}
                // tableClassName="upbase-table"
                headerSticky
                // headerStickyTop={45}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có chi phí' })}
                pagination={{
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: data?.list_cost_period?.data?.length,
                    loading,
                    basePath: '/finance/cost'
                }}
            />
        </Fragment>
    )
};

export default memo(CostTable);