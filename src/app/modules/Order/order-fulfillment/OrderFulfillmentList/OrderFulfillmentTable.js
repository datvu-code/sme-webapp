import React, { memo, useMemo, useState, useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import dayjs from "dayjs";
import { useHistory, useLocation } from 'react-router-dom';
import { OPTIONS_TYPE_PICKUP, STATUS_PICKUP, TABS_STATUS_FULFILLMENT } from "../OrderFulfillmentHelper";
import queryString from 'querystring';
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { formatNumberToCurrency } from "../../../../../utils";
import { Tooltip as CommonTooltip, Tab, TableBasic, DropdownWrapper } from "../../../../../ui/common";
import { InfoCircleLineIcon } from "../../order-list-batch/icons";

const OrderFulfillmentTable = ({ ids, setIds, loading, data, limit, page, error, params, dataSfCountSessionPick, optionsSubUser, setCurrentAction, onPackSessionPick, onPrintPickup }) => {
    const history = useHistory();
    const location = useLocation();
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl();
    const headerRef = useRef(null);
    const [headerStickyTop, setHeaderStickyTop] = useState(217);

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return data?.list_record?.some(item => item?.id === _id?.id);
    })?.length == data?.list_record?.length;

    const tabsOrderFulfillment = useMemo(() => {
        if (!dataSfCountSessionPick?.sfCountSessionPick) return TABS_STATUS_FULFILLMENT;
        const { total, total_new, total_picked, total_picking, total_ready, total_cancelled } = dataSfCountSessionPick?.sfCountSessionPick || {}

        return TABS_STATUS_FULFILLMENT?.map(tab => {
            let totalTabs = 0;
            if (!tab?.status) totalTabs = total;
            if (tab?.status == 1) totalTabs = total_new;
            if (tab?.status == 2) totalTabs = total_ready;
            if (tab?.status == 3) totalTabs = total_picking;
            if (tab?.status == 5) totalTabs = total_picked;
            if (tab?.status == 4) totalTabs = total_cancelled;

            return { ...tab, total: totalTabs }
        })
    }, [dataSfCountSessionPick, TABS_STATUS_FULFILLMENT]);

    const totalRecord = useMemo(() => {
        const findedTabActive = tabsOrderFulfillment?.find(tab => tab?.status == (params?.status || ''));
        return findedTabActive?.total;
    }, [tabsOrderFulfillment, params?.status]);

    const statusTabsData = useMemo(() => {
        return tabsOrderFulfillment?.map((tab) => {
            const { title, status, total } = tab || {};

            return {
                value: status,
                label: (
                    <span className="tw-inline-flex tw-items-center tw-gap-1">
                        <span>{title}</span>
                        {!!status && <span>({total})</span>}
                    </span>
                ),
                isActive: () => status == (params?.status || ''),
                onClick: () => {
                    setIds([]);
                    history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, status })}`);
                }
            };
        });
    }, [tabsOrderFulfillment, params, history, location.pathname, setIds]);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => {
            setIsCopied(false);
        }, 1500)
    };

    const columns = [
        {
            title: <div className="d-flex align-items-center">
                {(params?.status == 1 || params?.status == 2) && <div className="mr-2">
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
                <span>{formatMessage({ defaultMessage: 'Mã danh sách' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '13%',
            render: (_item, record) => {
                return <div className="d-flex align-items-center">
                    {(params?.status == 1 || params?.status == 2) && <Checkbox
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
                        className="tw-cursor-pointer tw-text-base"
                        style={{ color: '#0962f3' }}
                        onClick={() => window.open(`/orders/fulfillment/${record?.id}`, '_blank')}
                    >
                        {record?.code}
                    </span>
                    <CommonTooltip content={isCopied ? `Copied!` : `Copy to clipboard`}>
                        <span onClick={() => onCopyToClipBoard(record?.code)}
                            className='ml-2 tw-cursor-pointer'><i className="far fa-copy"></i></span>
                    </CommonTooltip>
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
                return <span className="tw-text-base">{record?.count_package}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Loại danh sách' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span className="tw-text-base">{OPTIONS_TYPE_PICKUP?.[record?.type]}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '12%',
            render: (_item, record) => {
                let colorText = '#000';
                if (record?.status == 1) colorText = '#00DB6D';
                if (record?.status == 5) colorText = '#0D6EFD';
                if (record?.status == 4) colorText = '#F80D0D';

                return <div>
                    <span style={{ color: colorText }} className="tw-text-base">{STATUS_PICKUP?.[record?.status]}</span>
                    {record?.status == 3 && <span className="ml-2">({record?.total_packaged}/<span className="text-primary">{record?.count_package}</span>)</span>}
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Nhân viên phụ trách' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                const subUser = optionsSubUser?.find(item => item?.value == record?.pic_id);

                return <span className="tw-text-base">{subUser?.username || ''}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian tạo' }),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '10%',
            render: (_item, record) => {
                return <span className="tw-text-base">{dayjs(record?.created_at).format('DD/MM/YYYY HH:mm')}</span>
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
                    <AuthorizationWrapper keys={['order_session_pickup_actions']}>
                        <div className="tw-flex tw-justify-center tw-items-center tw-w-full">
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: "Chọn" })}
                                options={[
                                    {
                                        label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                                        onClick: () => window.open(`/orders/fulfillment/${record?.id}`, '_blank'),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Phân công nhân viên" }),
                                        onClick: () => setCurrentAction({ id: record?.id, action: 'assign' }),
                                        condition: record?.status == 1,
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "In phiếu nhặt" }),
                                        onClick: () => onPrintPickup(record?.id, 64),
                                        condition: [2, 3, 5].includes(record?.status),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "In phiếu xuất" }),
                                        onClick: () => onPrintPickup(record?.id, 2),
                                        condition: [2, 3, 5].includes(record?.status),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "In vận đơn" }),
                                        onClick: () => onPrintPickup(record?.id, 1),
                                        condition: [3, 5].includes(record?.status),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Chuẩn bị hàng" }),
                                        onClick: () => onPackSessionPick(record?.id),
                                        condition: record?.status == 2,
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Huỷ" }),
                                        onClick: () => setCurrentAction({ id: record?.id, action: 'cancel' }),
                                        condition: [1, 2].includes(record?.status),
                                    },
                                ]}
                                variant="default"
                                toggleProps={{
                                    style: { width: 'fit-content' },
                                }}
                            />
                        </div>
                    </AuthorizationWrapper>
                );
            }
        },
    ];

    const totalPackage = useMemo(() => {
        return formatNumberToCurrency(dataSfCountSessionPick?.sfCountSessionPick?.total_package) ?? 0;
    }, [dataSfCountSessionPick]);

    useEffect(() => {
        if (headerRef?.current) {
            const rect = headerRef.current.getBoundingClientRect();
            if (rect?.height) {
                setHeaderStickyTop(rect.height + 60);
            }
        }
    }, [params?.status, ids?.length, totalPackage]);

    return (
        // <Card className="tw-mb-4">
        <div className="tw-mb-4">
            <div className="tw-p-4 tw-mb-0 tw-bg-white tw-rounded-t-lg tw-rounded-b-none"
                style={{ position: "sticky", top: 60, zIndex: 3 }}
                ref={headerRef}
            >
                <div className="tw-mb-4 tw-flex tw-items-center">
                    <span>{formatMessage({ defaultMessage: 'Tổng số lượng kiện hàng đã xử lý theo bộ lọc' })}</span>
                    <CommonTooltip content={formatMessage({ defaultMessage: 'Tổng số lượng kiện hàng đã xử lý được tính bằng tổng số lượng kiện hàng trong tất cả các danh sách đã tạo, ngoại trừ danh sách "Đã huỷ"' })}>
                        <InfoCircleLineIcon style={{ marginLeft: '4px', cursor: 'pointer' }} />
                    </CommonTooltip>
                    <span> : {totalPackage}</span>
                </div>

                <div className='tw-flex tw-justify-between tw-items-center tw-mb-4'>
                    {(params?.status == 1 || params?.status == 2) ? <div className='d-flex align-items-center' style={{ minHeight: 37.5 }}>
                        <AuthorizationWrapper keys={['order_session_pickup_actions']}>
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                options={[
                                    {
                                        label: formatMessage({ defaultMessage: "Phân công nhân viên" }),
                                        className: "d-flex",
                                        condition: params?.status == 1,
                                        onClick: () => setCurrentAction({ action: 'assign' }),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Chuẩn bị hàng" }),
                                        className: "d-flex",
                                        condition: params?.status == 2,
                                        onClick: () => onPackSessionPick(),
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Huỷ" }),
                                        className: "d-flex",
                                        condition: params?.status == 1 || params?.status == 2,
                                        onClick: () => setCurrentAction({ action: 'cancel' }),
                                    },
                                ]}
                                variant="secondary"
                                toggleProps={{
                                    disabled: ids?.length == 0,
                                }}
                            />
                        </AuthorizationWrapper>
                        <div className="tw-ml-4">
                            {formatMessage({ defaultMessage: 'Đã chọn: {count} danh sách' }, { count: ids?.length })}
                        </div>
                    </div> : <div></div>}

                </div>

                <div className="tw-min-h-15">
                    <div style={{ flex: 1 }}>
                        <Tab
                            tabs={statusTabsData}
                        // className="tw-border-none"
                        />
                    </div>
                </div>
            </div>

            <TableBasic
                columns={columns}
                data={data?.list_record || []}
                loading={loading}
                error={error}
                headerSticky
                headerStickyTop={headerStickyTop}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có danh sách xử lý đơn' })}
                pagination={!error ? {
                    page,
                    totalPage: Math.ceil(totalRecord / limit),
                    limit,
                    totalRecord,
                    count: data?.list_record?.length ?? 0,
                    loading,
                    basePath: '/orders/fulfillment/list',
                } : undefined}
            />
        </div>
    )
}

export default memo(OrderFulfillmentTable);