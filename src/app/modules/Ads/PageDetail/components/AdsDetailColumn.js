import React, { useMemo } from 'react';
import { useIntl } from "react-intl";
import { formatNumberToCurrency } from '../../../../../utils';
import { OBJECT_CAMPAIGN_TYPE_PRODUCT } from '../../constants';
import dayjs from 'dayjs';
import { INVENTORY_STATUS_MAP, STATUS_LIVE_MAP } from '../../PageList/constant/constant';
import useDetailCampaign from '../../hooks/useDetailCampaign';

const useAdsDetailColumn = ({ objective_type, id }) => {
    const formatMessage = useIntl();

    const { smeProducts } = useDetailCampaign(id, objective_type);

    const firstColumn = {
        title: 'Tên sản phẩm',
        key: 'campaign_info',
        width: 420,
        fixed: 'left',
        align: "left",
        render: (value, record) => {
            // Tìm sản phẩm tương ứng trong smeProducts dựa trên item_id
            const matchedProduct = smeProducts?.find(
                product => product.ref_id == record?.item_id
            );

            // Lấy thông tin từ matchedProduct hoặc fallback về record
            const productName = matchedProduct?.name || '--';
            const productId = matchedProduct?.ref_id || '--';
            const productImage = matchedProduct?.productAssets?.[0]?.ref_url || '';

            return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 12 }}>
                    <img
                        src={productImage}
                        alt=''
                        style={{ width: 40, height: 40, borderRadius: 4, objectFit: 'cover' }}
                    />

                    <div style={{ textAlign: 'left' }}>
                        <div className='line-clamp-single' style={{ maxWidth: 350, fontWeight: 500 }}>
                            {productName}
                        </div>
                        <span style={{ fontSize: '0.85em', color: '#666' }}>
                            ID: {productId}
                        </span>
                    </div>
                </div>
            )
        }
    }

    const dynamicColumns = useMemo(() => {
        return [
            {
                title: 'Trạng thái',
                dataIndex: 'item_status',
                width: 100,
                key: 'item_status',
                align: "left",
                render: (value) => {
                    const inventoryStatus = INVENTORY_STATUS_MAP.find(item => item?.value == value);
                    return (

                        <span
                            style={{ backgroundColor: `${inventoryStatus?.color}23`, color: inventoryStatus?.color, border: `1px solid ${inventoryStatus?.color}`, borderRadius: 16, padding: '2px 8px' }}>
                            {inventoryStatus?.label}
                        </span>
                    )
                }
            },
            {
                title: 'Chi phí',
                dataIndex: 'cost',
                key: 'cost',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'Đơn hàng (SKU)',
                dataIndex: 'orders',
                width: 160,
                key: 'orders',
                align: "right",
                render: (value) => value != null ? value : '--',
            },
            {
                title: 'Chi phí cho mỗi đơn hàng',
                dataIndex: 'cost_per_order',
                width: 160,
                key: 'cost_per_order',
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'Doanh thu gộp',
                dataIndex: 'gross_revenue',
                width: 160,
                key: 'gross_revenue',
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'ROI',
                dataIndex: 'roi',
                width: 100,
                key: 'roi',
                align: "right",
                render: (value) => {
                    return value != null ? formatNumberToCurrency(value) : '--';
                }
            },
        ]
    }, [formatMessage]);

    const columnLive = useMemo(() => {
        return [
            {
                title: 'Tên phiên LIVE',
                dataIndex: 'item_name',
                key: 'item_name',
                width: 300,
                align: "left",
                fixed: 'left',
                render: (value, record) => {
                    return (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 12, height: 40 }}>
                            <div className='line-clamp-single' style={{ maxWidth: 300, fontWeight: 500 }}>{value || '--'}</div>
                        </div>
                    )
                }

            },
            {
                title: 'Trạng thái',
                dataIndex: 'item_status',
                key: 'item_status',
                width: 160,
                align: "left",
                render: (value) => {
                    if (value == null) return '--';
                    const statusLive = STATUS_LIVE_MAP.find(item => item.value == value);
                    return (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 8, height: 8, backgroundColor: statusLive?.color, borderRadius: '50%' }}></span>
                        <span style={{ fontSize: 14, fontWeight: 500, color: '#343434' }}>{statusLive?.label}</span>
                    </span>)
                }
            },
            {
                title: 'Thời gian ra mắt',
                dataIndex: 'live_launched_time',
                key: 'live_launched_time',
                width: 160,
                align: "left",
                render: (value, record) => {
                    return value ?
                        <div>
                            <p>{dayjs(value).format('DD/MM/YYYY HH:mm:ss')}</p>
                            <p>{record?.live_duration ? record?.live_duration : '--'}</p>
                        </div> : '--';
                }
            },
            {
                title: 'Chi phí ròng',
                dataIndex: 'net_cost',
                key: 'net_cost',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'Chi phí',
                dataIndex: 'cost',
                key: 'cost',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'Chi phí cho mỗi đơn hàng',
                dataIndex: 'cost_per_order',
                key: 'cost_per_order',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'Đơn hàng (SKU)',
                dataIndex: 'orders',
                key: 'orders',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? value : '--';
                }
            },
            {
                title: 'Đơn hàng (Cửa hàng hiện tại)',
                dataIndex: 'all_shops_orders',
                key: 'all_shops_orders',
                width: 160,
                align: "right",
                render: (value) => value != null ? value : '--',
            },
            {
                title: 'Doanh thu gộp',
                dataIndex: 'gross_revenue',
                key: 'gross_revenue',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? <span>{formatNumberToCurrency(value)}{' '}VNĐ</span> : '--';
                }
            },
            {
                title: 'ROI',
                dataIndex: 'roi',
                key: 'roi',
                width: 100,
                align: "right",
                render: (value) => {
                    return value != null ? formatNumberToCurrency(value) : '--';
                }
            },
            {
                title: 'ROI (Cửa hàng hiện tại)',
                dataIndex: 'all_shops_roi',
                key: 'all_shops_roi',
                width: 140,
                align: "right",
                render: (value) => value != null ? formatNumberToCurrency(value) : '--',
            },
            {
                title: 'Số lượt xem phiên LIVE',
                dataIndex: 'live_views',
                key: 'live_views',
                width: 160,
                align: "right",
                render: (value) => {
                    return value != null ? value : '--';
                }
            },
            {
                title: 'Số lượt xem phiên LIVE trong 10 giây',
                dataIndex: 'ten_second_live_views',
                key: 'ten_second_live_views',
                width: 180,
                align: "right",
                render: (value) => {
                    return value != null ? value : '--';
                }
            },
            {
                title: 'Chi phí cho mỗi lượt xem phiên LIVE',
                dataIndex: 'cost_per_live_view',
                key: 'cost_per_live_view',
                width: 180,
                align: "right",
                render: (value) => value != null ? formatNumberToCurrency(value) : '--',
            },
            {
                title: 'Chi phí cho mỗi lượt xem phiên LIVE trong 10 giây',
                dataIndex: 'cost_per_10_second_live_view',
                key: 'cost_per_10_second_live_view',
                width: 200,
                align: "right",
                render: (value) => value != null ? formatNumberToCurrency(value) : '--',
            },
            // {
            //     title: 'Thời lượng phiên LIVE trung bình',
            //     dataIndex: 'live_duration',
            //     key: 'live_duration',
            //     width: 200,
            //     align: "right",
            //     render: (value) => value != null ? value : '--',
            // },
            {
                title: 'Số lượt theo dõi trong phiên LIVE',
                dataIndex: 'live_follows',
                key: 'live_follows',
                width: 200,
                align: "right",
                render: (value) => value != null ? value : '--',
            },
            {
                title: 'Lượt nhấp vào sản phẩm trong phiên LIVE',
                dataIndex: 'clicks',
                key: 'clicks',
                width: 200,
                align: "right",
                render: (value) => value != null ? value : '--',
            },
        ]
    }, [formatMessage]);

    const columns = useMemo(() => {
        if (objective_type == OBJECT_CAMPAIGN_TYPE_PRODUCT) {
            return [
                firstColumn,
                ...dynamicColumns,
            ]
        } else {
            return [
                ...columnLive
            ]
        }
    }, [firstColumn, dynamicColumns, columnLive, objective_type]);

    return columns;
}

export default useAdsDetailColumn;