import { useMutation } from '@apollo/client'
import dayjs from 'dayjs'
import React, { useCallback, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { useToasts } from 'react-toast-notifications'
import mutate_ScExportOrderFastDelivery from '../../../../../graphql/mutate_ScExportOrderFastDelivery'
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog'
import queryString from 'querystring'
import { useLocation } from 'react-router-dom'
import { TableBasic } from '../../../../../ui/common'

const STATUS = {
    total_order: 'total_order',
    total_packing: 'packing',
    total_packed: 'packed',
    total_shipped: 'shipping',
    total_unprocessed: 'unprocessed'
}

const GHNTableByTime = ({ title, data, dataStore }) => {
    const { addToast } = useToasts()
    const { formatMessage } = useIntl()
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const time_from = params?.from ? Number(params?.from) : dayjs().startOf('day').unix();
    const time_to = params?.to ? Number(params?.to) : dayjs().endOf('day').unix();
    const chanel = String(params?.channel);
    const store = params?.store;

    const list_store_by_store_id = useMemo(() => {
        // Nếu có param store => lọc theo danh sách store id
        if (store) {
            const storeIds = String(store)
                .split(',')
                .map(id => parseInt(id.trim(), 10))
                .filter(id => !isNaN(id));

            return dataStore?.sc_stores
                ?.filter(item => storeIds.includes(Number(item?.id)))
                ?.map(item => ({
                    name_store: item?.name,
                    connector_channel_code: item?.connector_channel_code,
                    store_id: item?.id
                }));
        }

        // Ngược lại, lọc theo channel
        return dataStore?.sc_stores
            ?.filter(item => item?.connector_channel_code == chanel)
            ?.map(item => ({
                name_store: item?.name,
                connector_channel_code: item?.connector_channel_code,
                store_id: item?.id
            }));
    }, [chanel, dataStore, store]);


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
                list_store: list_store_by_store_id,
                time_from: time_from,
                time_to: time_to,
                status: statusValue,
                time_slot: record?.time_range_key
            }
        });
    }, [time_from, time_to, mutateExportOrderFastDelivery, list_store_by_store_id]);


    const dataTable = useMemo(() => {
        return data?.summary_by_time_slot?.map(item => {
            return {
                delivery_rate_packed: item.delivery_rate_packed,
                fast_delivery_rate: item.fast_delivery_rate,
                label: item.label,
                time_range_key: item.time_range_key,
                total_order: item.total_order,
                total_packed: item.total_packed,
                total_packing: item.total_packing,
                total_shipped: item.total_shipped,
                total_unprocessed: item.total_unprocessed,
            }
        })
    }, [data])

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
            style={{ color: item > 0 ? '#ff4d4f' : '#000', cursor: item == 0 ? 'default' : 'pointer' }} onClick={() => {
                if (item == 0) return;
                handleExportOrderFastDelivery(statusKey, record);
            }}>{item}</span>
    }, [handleExportOrderFastDelivery])

    const columns = useMemo(() => {
        return [
            {
                title: 'Khung giờ đặt hàng',
                dataIndex: 'label',
                width: "22%",
                key: 'label',
                align: 'left',
            },
            {
                title: 'Tỷ lệ giao nhanh (%)',
                dataIndex: 'fast_delivery_rate',
                width: "13%",
                key: 'fast_delivery_rate',
                align: 'left',
                render: (item, record) => item ? getLabelRate(item, chanel) : (record?.total_order > 0 ? '0%' : '--')
            },
            {
                title: 'Tổng đơn hàng',
                dataIndex: 'total_order',
                width: "13%",
                key: 'total_order',
                align: 'left',
                render: (item, record) => valueItem(item, 'total_order', record)
            },
            {
                title: 'Đang đóng gói',
                dataIndex: 'total_packing',
                width: "13%",
                key: 'total_packing',
                align: 'left',
                render: (item, record) => valueItem(item, 'total_packing', record)
            },
            {
                title: 'Chờ lấy hàng',
                dataIndex: 'total_packed',
                width: "13%",
                key: 'total_packed',
                align: 'left',
                render: (item, record) => <span style={{ color: item > 0 ? '#ff4d4f' : '#000', cursor: 'pointer' }} onClick={() => {
                    handleExportOrderFastDelivery('total_packed', record)
                }}>{item}&nbsp;<span>{`(${record?.delivery_rate_packed || 0}%)`}</span></span>
            },
            {
                title: 'Đã bàn giao ĐVVC',
                dataIndex: 'total_shipped',
                width: "13%",
                key: 'total_shipped',
                align: 'left',
                render: (item, record) => valueItem(item, 'total_shipped', record)
            },
            {
                title: 'Cần xử lý',
                dataIndex: 'total_unprocessed',
                width: "13%",
                key: 'total_unprocessed',
                align: 'left',
                render: (item, record) => valueItem(item, 'total_unprocessed', record)
            },
        ]
    }, [handleExportOrderFastDelivery, valueItem, chanel])

    return (
        <>
            <LoadingDialog show={loadingExportOrderFastDelivery} />
            <div className="d-flex" style={{ flexDirection: 'column' }}>
                <div className="d-flex align-items-center justify-items-center mb-6">
                    <span className="fs-14" style={{ fontWeight: 'bold' }}>{formatMessage({ defaultMessage: 'Báo cáo theo khung giờ' })}</span>
                </div>
                <TableBasic
                    columns={columns}
                    data={dataTable}
                    loading={false}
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
            </div>
        </>
    )
}

export default GHNTableByTime