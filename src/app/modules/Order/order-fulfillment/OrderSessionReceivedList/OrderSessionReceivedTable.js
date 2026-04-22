import dayjs from "dayjs";
import queryString from 'querystring';
import React, { memo, useMemo, useState, useEffect, useRef } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
// import { shallowEqual, useSelector } from "react-redux";
import { useHistory, useLocation } from 'react-router-dom';
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { STATUS_SESSION_DELIVERY, TABS_STATUS_SESSION_DELIVERY } from "../OrderFulfillmentHelper";
import Tab from "../../../../../ui/common/Tab";
import Card from "@/ui/common/Card";
import { DropdownWrapper, TableBasic } from "../../../../../ui/common";

const OrderSessionReceivedTable = ({ ids, setIds, loading, data, limit, page, error, params, dataSfCountSessionReceived, setCurrentAction, onPrintReceived }) => {
    const history = useHistory();
    const location = useLocation();
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl();
    const headerRef = useRef(null);
    const [headerStickyTop, setHeaderStickyTop] = useState(0);
    // const user = useSelector((state) => state.auth.user, shallowEqual);

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return data?.list_record?.some(item => item?.id === _id?.id);
    })?.length == data?.list_record?.length;

    const tabsOrderFulfillment = useMemo(() => {
        if (!dataSfCountSessionReceived?.sfCountSessionReceived) return TABS_STATUS_SESSION_DELIVERY;
        const { total, total_new, total_completed, total_cancelled } = dataSfCountSessionReceived?.sfCountSessionReceived || {}

        return TABS_STATUS_SESSION_DELIVERY?.map(tab => {
            let totalTabs = 0;
            if (!tab?.status) totalTabs = total;
            if (tab?.status == 1) totalTabs = total_new;
            if (tab?.status == 3) totalTabs = total_completed;
            if (tab?.status == 2) totalTabs = total_cancelled;

            return { ...tab, total: totalTabs }
        })
    }, [dataSfCountSessionReceived, TABS_STATUS_SESSION_DELIVERY]);

    const totalRecord = useMemo(() => {
        const findedTabActive = tabsOrderFulfillment?.find(tab => tab?.status == (params?.status || ''));
        return findedTabActive?.total;
    }, [tabsOrderFulfillment, params?.status]);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => {
            setIsCopied(false);
        }, 1500)
    };

    useEffect(() => {
        if (headerRef?.current) {
            const rect = headerRef.current.getBoundingClientRect();
            if (rect?.height) {
                setHeaderStickyTop(rect.height + 91);
            }
        }
    }, [params?.status, ids?.length]);

    const columns = [
        {
            title: <div className="d-flex align-items-center">
                {(params?.status == 1 || params?.status == 3) && <div className="mr-2">
                    <Checkbox
                        size="checkbox-md"
                        inputProps={{
                            'aria-label': 'checkbox',
                        }}
                        isSelected={isSelectAll}
                        onChange={e => {
                            if (isSelectAll) {
                                setIds(ids.filter(x => {
                                    return !data?.list_record?.some(ffm => ffm.id === x.id);
                                }))
                            } else {
                                const tempArray = [...ids];
                                (data?.list_record || []).forEach(ffm => {
                                    if (ffm && !ids.some(item => item.id === ffm.id)) {
                                        tempArray.push(ffm);
                                    }
                                })
                                setIds(tempArray)
                            }
                        }}
                    />
                </div>}
                <span>{formatMessage({ defaultMessage: 'Mã phiên' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '15%',
            render: (_item, record) => {
                return <div className="d-flex align-items-center">
                    {(params?.status == 1 || params?.status == 3) && <Checkbox
                        size='checkbox-md'
                        className="mr-2"
                        inputProps={{
                            'aria-label': 'checkbox',
                        }}
                        isSelected={ids.some(_id => _id?.id == record?.id)}
                        onChange={e => {
                            if (ids.some((_id) => _id.id == record.id)) {
                                setIds(prev => prev.filter((_id) => _id.id != record.id));
                            } else {
                                setIds(prev => prev.concat([record]));
                            }
                        }}
                    />}
                    <span
                        className="cursor-pointer"
                        style={{ color: '#0962f3' }}
                        onClick={() => window.open(`/orders/session-received/${record?.id}`, '_blank')}
                    >
                        {record?.code}
                    </span>
                    <OverlayTrigger
                        overlay={
                            <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                                <span>
                                    {isCopied ? `Copied!` : `Copy to clipboard`}
                                </span>
                            </Tooltip>
                        }
                    >
                        <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(record?.code)}
                            className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>

                    </OverlayTrigger>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Số lượng kiện hàng' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span>{record?.count_package || 0}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Vận chuyển' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span>{record?.shipping_carrier || '--'}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                let colorText = '#000';
                if (record?.status == 1) colorText = '#00DB6D';
                if (record?.status == 3) colorText = '#0D6EFD';
                if (record?.status == 2) colorText = '#F80D0D';

                return <span style={{ color: colorText }}>{STATUS_SESSION_DELIVERY?.[record?.status]}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian tạo' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span>{dayjs(record?.updated_at).format('DD/MM/YYYY HH:mm')}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian nhận' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span>{!!record?.received_at ? dayjs.unix(record?.received_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Xử lý trả hàng' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                // if (record?.status != 3) return '--';

                return <div className="d-flex align-items-center">
                    <span>{record?.count_imported || 0}</span>
                    <span className="mx-1">/</span>
                    <span className="text-danger">{record?.count_package || 0}</span>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'center',
            width: '8%',
            render: (_item, record) => {
                return (
                    <AuthorizationWrapper keys={['order_session_received_actions']}>
                        <div className="tw-flex tw-justify-center tw-items-center">
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: "Chọn" })}
                                options={[
                                    {
                                        label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                                        onClick: () => window.open(`/orders/session-received/${record?.id}`, '_blank'),
                                    },
                                    {
                                        condition: record?.status == 1 || record?.status == 3,
                                        label: formatMessage({ defaultMessage: "In biên bản" }),
                                        onClick: () => onPrintReceived(record?.id),
                                    },
                                    {
                                        condition: record?.status == 1,
                                        label: formatMessage({ defaultMessage: "Nhận hàng" }),
                                        onClick: () => setCurrentAction({ id: record?.id, action: 'complete' }),
                                    },
                                    {
                                        condition: record?.status == 1,
                                        label: formatMessage({ defaultMessage: "Huỷ phiên" }),
                                        onClick: () => setCurrentAction({ id: record?.id, action: 'cancel' }),
                                    },
                                ]}
                                variant="default"
                            />
                        </div>
                    </AuthorizationWrapper>
                )
            }
        },
    ];

    return <div className="mt-8">
        <Card isCardInline style={{ position: 'sticky', top: 60, zIndex: 3 }}>
            <div ref={headerRef}>
                <div className='tw-flex tw-justify-between tw-items-center'>
                    {(params?.status == 1 || params?.status == 3) ? (
                        <div className='d-flex align-items-center' style={{ minHeight: 37.5 }}>
                            <AuthorizationWrapper keys={['order_session_received_actions']}>
                                <DropdownWrapper
                                    toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                    variant='secondary'
                                    toggleProps={{
                                        disabled: !ids?.length,
                                    }}
                                    options={[
                                        {
                                            condition: params?.status == 1 || params?.status == 3,
                                            label: formatMessage({ defaultMessage: "In biên bản" }),
                                            onClick: () => onPrintReceived(),
                                        },
                                        {
                                            condition: params?.status == 1,
                                            label: formatMessage({ defaultMessage: "Nhận hàng" }),
                                            onClick: () => setCurrentAction({ action: 'complete' }),
                                        },
                                        {
                                            condition: params?.status == 1,
                                            label: formatMessage({ defaultMessage: "Huỷ" }),
                                            onClick: () => setCurrentAction({ action: 'cancel' }),
                                        },
                                    ]}
                                />
                            </AuthorizationWrapper>
                            <div className="ml-4">
                                <span>{formatMessage({ defaultMessage: 'Đã chọn: ' })} <span className={` ${ids?.length ? 'tw-text-primary' : ''}`}>{ids?.length}{' '}{formatMessage({ defaultMessage: 'phiên' })}</span></span>
                            </div>
                        </div>
                    ) : <div></div>}

                </div>

                <div className="tw-flex tw-w-full">
                    <div style={{ flex: 1 }}>
                        <Tab
                            className="tw-w-full"
                            tabs={(tabsOrderFulfillment || []).map(t => {
                                const isTabActive = t.status == (params?.status || '');
                                return {
                                    value: `${t?.status || ''}`,
                                    label: (
                                        <span className="d-flex align-items-center">
                                            <span>{t.title}</span>
                                            {!!t?.status && <span className="ml-2">({t.total})</span>}
                                        </span>
                                    ),
                                    isActive: () => isTabActive,
                                    onClick: () => {
                                        setIds([]);
                                        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, status: t?.status })}`);
                                    },
                                };
                            })}
                        />
                    </div>
                </div>
            </div>
        </Card>
        <div style={{ position: 'relative' }}>
            <TableBasic
                columns={columns}
                data={data?.list_record || []}
                loading={loading}
                error={error}
                tableClassName="upbase-table mb-4"
                tableLayout="auto"
                headerSticky
                headerStickyTop={headerStickyTop}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có phiên nhận' })}
                pagination={{
                    page,
                    totalPage: Math.ceil(totalRecord / limit),
                    loading,
                    limit,
                    totalRecord,
                    count: data?.list_record?.length,
                    basePath: '/orders/session-received/list',
                }}
            />
        </div>
    </div>
}

export default memo(OrderSessionReceivedTable);