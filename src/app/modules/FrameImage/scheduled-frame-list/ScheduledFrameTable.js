import React, { Fragment, useMemo, useState, memo } from 'react'
import { useIntl } from 'react-intl'
import { useHistory, useLocation, Link } from "react-router-dom";
import queryString from "querystring";
import { useToasts } from 'react-toast-notifications';
import { useMutation, useQuery } from '@apollo/client';
import _, { omit } from 'lodash';
import { Checkbox, DropdownWrapper, Tab, TableBasic } from '../../../../ui/common';
import StatusBadge from '../../../../ui/common/StatusBadge';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import dayjs from 'dayjs';
import { formatNumberToCurrency } from '../../../../utils';
import { STATUS_LIST_SCHEDULED_FRAME } from '../FrameImageHelper';
import InfoProduct from '../../../../components/InfoProduct';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import HoverImage from '../../../../components/HoverImage';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';

const ScheduledFrameTable = ({ ids, setIds, loading, data, optionsStore, page, limit, loadingFrameImg, dataFrame, loadingSummaryScheduledFrame, summaryScheduledFrame, onAction, onRetryScheduledFrame, showPagination = true }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();

    const COUNT_SCHEDULED_FRAME = {
        1: summaryScheduledFrame['waiting'] ?? 0,
        2: summaryScheduledFrame['applying'] ?? 0,
        3: summaryScheduledFrame['finished'] ?? 0,
        4: summaryScheduledFrame['error'] ?? 0,
    };

    let totalRecord = COUNT_SCHEDULED_FRAME[+params?.status] ?? (summaryScheduledFrame['total'] ?? 0)
    let totalPage = Math.ceil(totalRecord / limit);

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return data?.some(item => item?.id === _id?.id);
    })?.length == data?.length;

    const columns = [
        {
            title: <div className='d-flex align-items-center'>
                {!!params?.status && (
                    <div className="mr-1">
                        <Checkbox
                            size="checkbox-md"
                            isSelected={isSelectAll}
                            onChange={e => {
                                if (isSelectAll) {
                                    setIds(ids.filter(x => {
                                        return !data?.some(ticket => ticket.id === x.id);
                                    }))
                                } else {
                                    const tempArray = [...ids];
                                    (data || []).forEach(ticket => {
                                        if (ticket && !ids.some(item => item.id === ticket.id)) {
                                            tempArray.push(ticket);
                                        }
                                    })
                                    setIds(tempArray)
                                }
                            }}
                        />
                    </div>
                )}
                <span>{formatMessage({ defaultMessage: 'Tên lịch' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            width: '25%',
            align: 'left',
            render: (item, record) => {
                const store = optionsStore.find(st => st?.value == record?.store_id);

                return <div className='d-flex align-items-start'>
                    {!!params?.status && (
                        <div className='mr-1 mt-1'>
                            <Checkbox
                                size="checkbox-md"
                                isSelected={ids.some(_id => _id?.id == record?.id)}
                                onChange={e => {
                                    if (ids.some((_id) => _id.id == record?.id)) {
                                        setIds(prev => prev.filter((_id) => _id.id != record?.id));
                                    } else {
                                        setIds(prev => prev.concat([record]));
                                    }
                                }}
                            />
                        </div>
                    )}
                    <div className='d-flex flex-column'>
                        <InfoProduct
                            name={record?.title}
                            isSingle
                            productOrder={true}
                            url={() => window.open(`/frame-image/scheduled-frame/${record?.id}`, "_blank")}
                        />
                        {!!store && <div className='mt-2 d-flex align-items-center'>
                            <img
                                style={{ width: 15, height: 15 }}
                                src={store?.logo}
                                className="mr-2"
                            />
                            <span>{store?.label}</span>
                        </div>}
                    </div>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Khung mẫu' }),
            dataIndex: 'frame_id',
            key: 'frame_id',
            align: 'left',
            width: '15%',
            render: (item, record) => {
                const frame = dataFrame?.find(fr => fr?.id == item);

                if (!frame) {
                    return formatMessage({ defaultMessage: 'Khung mẫu đã bị xóa' })
                }

                return <Fragment>
                    {loadingFrameImg && (
                        <div className='d-flex flex-column'>
                            <Skeleton
                                style={{
                                    width: 40, height: 40, marginRight: 4,
                                    borderRadius: 8, minWidth: 40
                                }}
                                count={1}
                            />
                            <div className='mt-2'>
                                <Skeleton
                                    style={{
                                        width: '80%', height: 10,
                                        borderRadius: 8, minWidth: '80%'
                                    }}
                                    count={1}
                                />
                            </div>
                        </div>
                    )}
                    {!loadingFrameImg && <div className='d-flex flex-column'>
                        <Link to={`/frame-image/editor/${frame?.id}`} target="_blank">
                            <HoverImage
                                styles={{ borderRadius: '4px', border: '1px solid #d9d9d9', cursor: 'pointer', marginRight: 10 }}
                                size={{ width: 320, height: 320 }}
                                defaultSize={{ width: 40, height: 40 }}
                                url={frame?.asset_url || ''}
                            />
                        </Link>
                        <div className='mt-2'>
                            <InfoProduct
                                name={frame?.name}
                                isSingle
                                productOrder={true}
                                url={() => window.open(`/frame-image/editor/${frame?.id}`, "_blank")}
                            />
                        </div>
                    </div>}
                </Fragment>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian lập lịch' }),
            dataIndex: 'id',
            key: 'id',
            width: '25%',
            render: (item, record) => {
                return <div className='d-flex flex-column'>
                    <div className='d-flex align-items-center mb-1'>
                        <span className='mr-1'>{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                        <span>{dayjs(record?.created_at).format('HH:mm DD/MM/YYYY')}</span>
                    </div>
                    <div className='d-flex align-items-center mb-1'>
                        <span className='mr-1'>{formatMessage({ defaultMessage: 'Thời gian áp khung' })}:</span>
                        <span>{dayjs(record?.apply_from_time).format('HH:mm:ss DD/MM/YYYY')}</span>
                    </div>
                    <div className='d-flex align-items-center'>
                        <span className='mr-1'>{formatMessage({ defaultMessage: 'Thời gian gỡ khung' })}:</span>
                        <span>{dayjs(record?.apply_to_time).format('HH:mm:ss DD/MM/YYYY')}</span>
                    </div>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Số sản phẩm' }),
            dataIndex: 'count_product_success',
            key: 'count_product_success',
            width: '10%',
            render: (item, record) => {
                return <span>{formatNumberToCurrency(record?.count_product_success + record?.count_product_error)}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            dataIndex: 'status',
            key: 'status',
            width: '15%',
            render: (item, record) => {
                const isStatusProcessing = record?.status != 1;
                const statusScheduled = STATUS_LIST_SCHEDULED_FRAME.find(it => it?.status == record?.status);
                const statusBadgeType = record?.status === 1 ? 'infoLight' : record?.status === 2 ? 'warning' : record?.status === 3 ? 'success' : 'error';

                return (
                    <div className={`d-flex align-items-center`}>
                        <StatusBadge
                            type={statusBadgeType}
                            label={statusScheduled?.title}
                            className="tw-mr-2 tw-whitespace-nowrap"
                        />
                        {isStatusProcessing && (
                            <>
                                {record?.count_product_error > 0 ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="text-danger bi bi-exclamation-triangle-fill" viewBox="0 0 16 16">
                                        <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="text-success bi bi-check-circle" viewBox="0 0 16 16">
                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                        <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z" />
                                    </svg>
                                )}
                            </>
                        )}
                    </div>
                );
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Hành động' }),
            dataIndex: 'id',
            key: 'id',
            width: '10%',
            render: (item, record) => {
                const actionOptions = [
                    {
                        label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                        onClick: (e) => {
                            e?.preventDefault?.();
                            window.open(`/frame-image/scheduled-frame/${record?.id}`, '_blank');
                        },
                    },
                    {
                        label: formatMessage({ defaultMessage: 'Thử lại' }),
                        condition: (record?.status == 3 || record?.status == 2) && record?.count_product_error > 0,
                        onClick: () => onRetryScheduledFrame(record?.id),
                    },
                    {
                        label: formatMessage({ defaultMessage: 'Kết thúc' }),
                        condition: record?.status == 1 || record?.status == 2,
                        onClick: () => onAction(record?.id, record?.status == 1 ? 'finish' : 'finish-inprogress'),
                    },
                    {
                        label: formatMessage({ defaultMessage: 'Sao chép lịch' }),
                        onClick: (e) => {
                            e?.preventDefault?.();
                            history.push({
                                pathname: `/frame-image/scheduled-frame-create`,
                                state: { scheduled: record },
                            });
                        },
                    },
                    {
                        label: formatMessage({ defaultMessage: 'Xóa lịch' }),
                        condition: (record?.status == 1 || record?.status == 3) && record?.count_product_error == 0,
                        onClick: () => onAction(record?.id, record?.status == 1 ? 'delete' : 'delete-finish'),
                    },
                ];
                return (
                    <AuthorizationWrapper keys={['frame_schedule_action']}>
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: 'Chọn' })}
                            options={actionOptions}
                            drop="down"
                            showChevron
                        />
                    </AuthorizationWrapper>
                );
            }
        },
    ];

    return (
        <Fragment>
            <div className="tw-flex tw-w-full tw-mt-2 tw-mb-4 tw-bg-white tw-z-[1] tw-px-4" style={{ borderBottom: 'none' }}>
                <div className="tw-flex-1">
                    <Tab
                        tabs={STATUS_LIST_SCHEDULED_FRAME.map((_tab, index) => {
                            const { title, status } = _tab;
                            const count = COUNT_SCHEDULED_FRAME[+status] ?? (summaryScheduledFrame['total'] ?? 0);
                            return {
                                label: (
                                    <>
                                        {title}
                                        <span className="tw-ml-1">
                                            ({loadingSummaryScheduledFrame ? '--' : count})
                                        </span>
                                    </>
                                ),
                                value: status,
                                isActive: () => status == (params?.status ?? ""),
                                onClick: () => {
                                    setIds([]);
                                    const queryParams = _.omit({ ...params, page: 1, status }, [""]);
                                    history.push(`${location.pathname}?${queryString.stringify(queryParams)}`);
                                },
                            };
                        })}
                    />
                </div>
            </div>

            <TableBasic
                columns={columns}
                data={data || []}
                loading={loading}
                emptyMessage={
                    <div className="d-flex flex-column align-items-center justify-content-center my-10">
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                        <span className="mt-4">{formatMessage({ defaultMessage: 'Chưa có danh sách áp khung' })}</span>
                    </div>
                }
                headerStickyTop={60}
                pagination={showPagination ? {
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: data?.length ?? 0,
                    loading,
                    basePath: '/frame-image/scheduled-frame',
                } : undefined}
            />
        </Fragment>
    )
};

export default memo(ScheduledFrameTable);