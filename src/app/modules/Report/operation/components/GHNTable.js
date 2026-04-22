import { useMutation } from '@apollo/client';
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import mutate_ScExportOrderFastDelivery from '../../../../../graphql/mutate_ScExportOrderFastDelivery';
import dayjs from 'dayjs';
import { useToasts } from 'react-toast-notifications';
import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { ReSelectStandalone, TableBasic } from '../../../../../ui/common';

const STATUS = {
    total_order: 'total_order',
    total_packing: 'packing',
    total_packed: 'packed',
    total_shipped: 'shipping',
    total_unprocessed: 'unprocessed'
}

const GHNTable = ({ data, dataStore }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()

    const params = queryString.parse(useLocation().search.slice(1, 100000));

    const time_from = params?.from ? Number(params?.from) : dayjs().startOf('day').unix();
    const time_to = params?.to ? Number(params?.to) : dayjs().endOf('day').unix();

    const channel = String(params?.channel || '');
    const passThreshold = channel.includes('tiktok') ? 95 : 85;

    const [mutateExportOrderFastDelivery, { loading: loadingExportOrderFastDelivery }] =
        useMutation(mutate_ScExportOrderFastDelivery, {
            onCompleted: (data) => {
                try {
                    const response = data?.scExportOrderFastDelivery;

                    if (response?.success == 1) {
                        addToast(
                            formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán thành công" }),
                            { appearance: "success" }
                        );

                        // Download file
                        if (response?.link) {
                            const link = document.createElement("a");
                            link.href = response.link;
                            link.target = "_blank";
                            link.download = "";
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                        }
                    } else {
                        addToast(
                            response?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công" }),
                            { appearance: "error" }
                        );
                    }
                } catch (err) {
                    console.error("Error handling export response:", err);
                    addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra khi xử lý kết quả" }), { appearance: "error" });
                }
            },

            onError: (error) => {
                console.error("Error exporting:", error);
                addToast(
                    error?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công" }),
                    { appearance: "error" }
                );
            }
        });

    const handleExportOrderFastDelivery = useCallback((statusKey, record) => {
        const statusValue = STATUS[statusKey];
        if (!statusValue) return;

        mutateExportOrderFastDelivery({
            variables: {
                list_store: record?.store
                    ? [{
                        store_id: record.store.id,
                        name_store: record.store.name,
                        connector_channel_code: record.store.connector_channel_code
                    }]
                    : [],
                time_from: time_from,
                time_to: time_to,
                status: statusValue,
                time_slot: record?.time_range_key
            }
        });
    }, [time_from, time_to, mutateExportOrderFastDelivery]);

    // Dữ liệu gốc theo từng gian hàng + khung giờ
    const baseDataTable = (data?.report_fast_delivery_by_store || [])?.flatMap(item => {
        const store = dataStore?.sc_stores?.find(s => s?.id == item?.store_id);
        const channel = dataStore?.op_connector_channels?.find(c => c?.code == store?.connector_channel_code)
        return item?.store_time_slots_report?.map((_, index) => {
            return {
                _fast_delivery_rate: item?.fast_delivery_rate,
                store_id: item?.store_id,
                ..._,
                index,
                rowSpan: item?.store_time_slots_report?.length,
                store: { ...store, logo: channel?.logo_asset_url }
            }
        })
    })

    const getLabelRate = (value, channel) => {
        let color = '';
        if (channel == "shopee") {
            if (value >= 85) color = "#41E432"
            else if (value >= 80) color = "#FFCC00";
            else color = "#ff4d4f"
        }
        if (channel == 'tiktok') {
            if (value >= 95) color = "#41E432"
            else if (value >= 90) color = "#FFCC00";
            else color = "#ff4d4f"
        }
        return <span style={{ color }}>{value ? value : 0}%</span>
    }

    const valueItem = useCallback((item, statusKey, record) => {
        return <span
            style={{ color: item > 0 ? '#ff4d4f' : '#000', cursor: item > 0 ? 'pointer' : 'default' }} onClick={() => {
                if (item == 0) return;
                handleExportOrderFastDelivery(statusKey, record)
            }}>{item}</span>
    }, [handleExportOrderFastDelivery]);

    // Bộ lọc theo thời gian đặt hàng (multi, không có option "Tất cả"; mặc định chọn tất cả)
    const [selectedTimeRange, setSelectedTimeRange] = useState([]);
    const [selectedPercent, setSelectedPercent] = useState({ value: 'all', label: formatMessage({ defaultMessage: 'Tất cả' }) });

    const optionsTimeRangeFilter = useMemo(() => {
        const map = new Map();
        (baseDataTable || []).forEach(item => {
            const key = item?.time_range_key;
            if (key && !map.has(key)) {
                map.set(key, {
                    label: item?.label,
                    value: key
                });
            }
        });
        return Array.from(map.values());
    }, [baseDataTable]);

    const optionsPercentFilter = [
        { label: formatMessage({ defaultMessage: 'Tất cả' }), value: 'all' },
        { label: formatMessage({ defaultMessage: 'Đã đạt' }), value: 'passed' },
        { label: formatMessage({ defaultMessage: 'Chưa đạt' }), value: 'failed' },
    ]

    // Khi đổi channel -> reset các bộ lọc cục bộ về mặc định (tất cả)
    useEffect(() => {
        setSelectedTimeRange([]);
        setSelectedPercent({ value: 'all', label: formatMessage({ defaultMessage: 'Tất cả' }) });
    }, [channel, formatMessage]);

    const filteredDataTable = useMemo(() => {
        let result = baseDataTable || [];

        /* ===== Filter khung giờ ===== */
        const selectedRangeValues = (selectedTimeRange || []).map(opt => opt?.value).filter(Boolean);

        if (selectedRangeValues.length > 0) result = result.filter(item => item?.time_range_key && selectedRangeValues.includes(item?.time_range_key));

        /* ===== Filter tỷ lệ ===== */
        if (selectedPercent?.value !== 'all') {
            result = result.filter(item => {
                const rate = Number(item?.fast_delivery_rate || 0);

                if (selectedPercent.value === 'passed') return rate >= passThreshold
                if (selectedPercent.value === 'failed') return rate < passThreshold
                return true;
            });
        }

        /* ===== Re-calc index + rowSpan theo store ===== */
        const groupedByStore = new Map();

        result.forEach(row => {
            const key = row.store_id;
            if (!groupedByStore.has(key)) { groupedByStore.set(key, []) }
            groupedByStore.get(key).push(row);
        });

        const normalized = [];
        groupedByStore.forEach(groupRows => {
            const rowSpan = groupRows.length;

            groupRows.forEach((row, idx) => {
                normalized.push({
                    ...row,
                    index: idx,
                    rowSpan
                });
            });
        });

        return normalized;
    }, [baseDataTable, selectedTimeRange, selectedPercent, passThreshold]);


    // Kiểm tra xem có filter đang được áp dụng không
    const storeFilterMap = useMemo(() => {
        const map = new Map();

        // base
        (baseDataTable || []).forEach(row => {
            const key = row.store_id;
            if (!map.has(key)) { map.set(key, { base: 0, filtered: 0 }) }
            map.get(key).base += 1;
        });

        // filtered
        (filteredDataTable || []).forEach(row => {
            const key = row.store_id;
            if (!map.has(key)) { map.set(key, { base: 0, filtered: 0 }) }
            map.get(key).filtered += 1;
        });

        return map;
    }, [baseDataTable, filteredDataTable]);

    const isFilteredByStore = useCallback(
        (storeId) => {
            const info = storeFilterMap.get(storeId);
            if (!info) return false;

            return info.filtered < info.base;
        },
        [storeFilterMap]
    );


    const columns = useMemo(() => {
        return [
            {
                title: 'Gian hàng',
                dataIndex: 'store_id',
                width: "20%",
                key: 'store_id',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                render: (item, record) => {
                    const obj = {
                        children: <>
                            {!!record?.store?.logo && <img src={record?.store?.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                            {record?.store?.name}
                        </>,
                        props: {}
                    }
                    if (record?.index == 0)
                        obj.props.rowSpan = record?.rowSpan
                    else obj.props.rowSpan = 0
                    return obj
                },
                align: 'left',
                fixed: true
            },
            {
                title: (
                    <div>
                        <span className='pr-1'>{formatMessage({ defaultMessage: "Tỷ lệ giao nhanh (%)" })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip title="#1234443241434">
                                    <span>{formatMessage({ defaultMessage: "Tỉ lệ giao hàng nhanh gian hàng = Số lượng đơn đúng hạn/Tổng số lượng đơn phát sinh * 100%" })}</span>
                                </Tooltip>
                            }
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                            </svg>
                        </OverlayTrigger>
                    </div>
                ),
                dataIndex: '_fast_delivery_rate',
                width: "14%",
                key: '_fast_delivery_rate',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                render: (item, record) => {
                    const isFiltered = isFilteredByStore(record.store_id);

                    const obj = {
                        children: isFiltered
                            ? '--'
                            : item
                                ? getLabelRate(item, record?.store?.connector_channel_code)
                                : (record?.total_order > 0 ? '0%' : '--'),
                        props: {}
                    };

                    if (record.index === 0) {
                        obj.props.rowSpan = record.rowSpan;
                    } else {
                        obj.props.rowSpan = 0;
                    }

                    return obj;
                },
                align: 'left',
            },
            {
                title: 'Thời gian đặt hàng',
                dataIndex: 'label',
                width: "14%",
                key: 'label',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => {
                    return <div>{item} &nbsp;
                        {(record?.time_range_key == 'shopee_evening_n'
                            || record?.time_range_key == 'tiktok_after_n') &&
                            <OverlayTrigger
                                overlay={
                                    <Tooltip title="#1234443241434">
                                        <span>{formatMessage({ defaultMessage: "Theo dõi số lượng đơn cần xử lý cho ngày tiếp theo" })}</span>
                                    </Tooltip>
                                }
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                </svg>
                            </OverlayTrigger>}
                    </div>
                }
            },
            {
                title: (
                    <div>
                        <span className='pr-1'>{formatMessage({ defaultMessage: "Tỉ lệ giao nhanh theo khung giờ (%)" })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip title="#1234443241434">
                                    <span>{formatMessage({ defaultMessage: "Tỉ lệ giao hàng nhanh theo khung giờ = Số lượng đơn đúng hạn phát sinh theo khung giờ đó/Tổng số lượng đơn phát sinh theo khung giờ đó * 100%" })}</span>
                                </Tooltip>
                            }
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                            </svg>
                        </OverlayTrigger>
                    </div>
                ),
                dataIndex: 'fast_delivery_rate',
                width: "13%",
                key: 'fast_delivery_rate',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => item ? getLabelRate(item, record?.store?.connector_channel_code) : (record?.total_order > 0 ? '0%' : '--')
            },
            {
                title: 'Tổng đơn hàng',
                dataIndex: 'total_order',
                width: "13%",
                key: 'total_order',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => valueItem(item, 'total_order', record)
            },
            {
                title: 'Đang đóng gói',
                dataIndex: 'total_packing',
                width: "13%",
                key: 'total_packing',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => valueItem(item, 'total_packing', record)
            },
            {
                title: 'Chờ lấy hàng',
                dataIndex: 'total_packed',
                width: "13%",
                key: 'total_packed',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => {
                    return <span
                        style={{ color: item > 0 ? '#ff4d4f' : '#000', cursor: item > 0 ? 'pointer' : 'default' }} onClick={() => {
                            if (item == 0) return;
                            handleExportOrderFastDelivery('total_packed', record)
                        }}>{item}&nbsp;{`(${record?.delivery_rate_packed || 0}%)`}</span>
                }
            },
            {
                title: 'Đã bàn giao ĐVVC',
                dataIndex: 'total_shipped',
                width: "13%",
                key: 'total_shipped',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => valueItem(item, 'total_shipped', record)
            },
            {
                title: 'Cần xử lý',
                dataIndex: 'total_unprocessed',
                width: "13%",
                key: 'total_unprocessed',
                onHeaderCell: () => ({ style: { verticalAlign: 'top' } }),
                align: 'left',
                render: (item, record) => valueItem(item, 'total_unprocessed', record)
            },
        ]
    }, [isFilteredByStore, valueItem, handleExportOrderFastDelivery, formatMessage]);

    return (<>
        <LoadingDialog show={loadingExportOrderFastDelivery} />
        <div className="d-flex justify-content-between align-items-center mb-6">
            <div className="d-flex align-items-center justify-items-center">
                <span className="fs-14" style={{ fontWeight: 'bold' }}>{formatMessage({ defaultMessage: 'Báo cáo theo gian hàng' })}</span>
                <span className="fs-13 ml-2 text-muted">
                    {formatMessage({ defaultMessage: '(N là ngày được chọn)' })}
                </span>
            </div>
            <div className="d-flex align-items-center justify-items-center" style={{ gap: 8 }}>
                <FilterIcon />
                <span style={{ fontSize: 13 }}>{formatMessage({ defaultMessage: 'Lọc: ' })}</span>
                <div style={{ width: 390 }}>
                    <ReSelectStandalone
                        isMulti
                        options={optionsTimeRangeFilter}
                        value={selectedTimeRange}
                        isClearable
                        placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                        onChange={(option) => {
                            const next = option || [];
                            setSelectedTimeRange(next);
                        }}
                        size="large"
                        style={{ width: '100%' }}
                    />
                </div>
                <ReSelectStandalone
                    options={optionsPercentFilter}
                    value={selectedPercent}
                    onChange={(option) => {
                        setSelectedPercent(option || { value: 'all', label: formatMessage({ defaultMessage: 'Tất cả' }) })
                    }}
                    size="large"
                    style={{ width: 200 }}
                />

            </div>
        </div>
        <TableBasic
            columns={columns}
            data={filteredDataTable}
            loading={false}
            headerSticky={true}
            headerStickyTop={60}
            error={null}
            emptyMessage={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
            components={{
                header: {
                    wrapper: (props) => (
                        <thead
                            {...props}
                            style={{
                                background: "#F3F6F9",
                                fontWeight: "500",
                            }}
                        />
                    ),
                },
            }}
        />
    </>
    )
};

export default GHNTable;

const FilterIcon = () => {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.6975 17.4475C11.5453 17.4474 11.396 17.4056 11.2659 17.3267L8.48754 15.66C8.17494 15.4715 7.91618 15.2056 7.73621 14.888C7.55624 14.5704 7.46113 14.2117 7.46004 13.8467V10.0758C7.46058 9.80971 7.37782 9.55008 7.22337 9.33335L3.34421 3.88168C3.25363 3.75583 3.19957 3.6074 3.18801 3.45277C3.17645 3.29814 3.20783 3.14332 3.27869 3.00539C3.34955 2.86747 3.45713 2.7518 3.58957 2.67115C3.722 2.5905 3.87415 2.548 4.02921 2.54835H15.9709C16.1261 2.5477 16.2784 2.59001 16.411 2.6706C16.5436 2.75119 16.6514 2.8669 16.7223 3.00494C16.7932 3.14297 16.8245 3.29794 16.8128 3.45268C16.8011 3.60742 16.7468 3.7559 16.6559 3.88168L12.7767 9.33335C12.622 9.54998 12.5389 9.80962 12.5392 10.0758V16.6042C12.539 16.8275 12.4503 17.0416 12.2925 17.1997C12.1348 17.3577 11.9208 17.4469 11.6975 17.4475ZM4.02921 3.38585L7.90171 8.85001C8.15835 9.20705 8.29545 9.63614 8.29337 10.0758V13.8458C8.29368 14.067 8.35116 14.2844 8.46023 14.4769C8.5693 14.6693 8.72625 14.8303 8.91587 14.9442L11.6942 16.6108L11.7059 10.075C11.704 9.63522 11.8414 9.20612 12.0984 8.84918L15.9767 3.39751L4.02921 3.38585Z" fill="#343434" />
        </svg>
    )
}