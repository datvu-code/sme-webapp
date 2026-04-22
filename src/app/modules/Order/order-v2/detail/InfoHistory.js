import clsx from 'clsx';
import dayjs from 'dayjs';
import React, { memo, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Card } from "../../../../../_metronic/_partials/controls";
import { useFormikContext } from 'formik';

const InfoHistory = () => {
    const { formatMessage } = useIntl();
    const [tabHistory, setTabHistory] = useState('order');
    const [shippingId, setShippingId] = useState();
    const { values } = useFormikContext();
    const packages = values?.logisticsPackages || [];
    const TAB_SHIPPING_HISTORY = [
        { key: 'order', title: formatMessage({ defaultMessage: 'Đóng gói' }) },
        { key: 'shipping', title: formatMessage({ defaultMessage: 'Vận chuyển' }) },
    ];

    const _style = {
        lineHeight: "24px",
        width: "24px",
        borderRadius: "24px",
        background: "#fff",
        textAlign: "center",
        cursor: "pointer",
        boxShadow: "0px 0px 4px 0px #999",
        position: "absolute",
        top: 0,
    }
    // const { data: orderHistory, loading: loadingOrderHistory } = useQuery(query_scOrderHistory, {
    //     variables: {
    //         order_id: orderId,
    //     },
    //     fetchPolicy: 'cache-and-network'
    // });

    // const dataHistoryOrder = useMemo(
    //     () => {
    //         if (!orderHistory && orderHistory?.scOrderHistory?.length == 0) return [];

    //         const filteredHistoryOrder = [
    //             ...filter(orderHistory?.scOrderHistory, _order => _order?.status === 'CREATED'),
    //             ...filter(orderHistory?.scOrderHistory, _order => _order?.status != 'CREATED')
    //         ];
    //         const sortedHistoryOrder = filteredHistoryOrder?.map(
    //             (_order, index) => {
    //                 let { status } = _order || {};
    //                 return {
    //                     ..._order,
    //                     status_name: statusOrderDetail[status],
    //                     isActiveBar: index == filteredHistoryOrder?.length - 1 ? true : false,
    //                     isActive: index == filteredHistoryOrder?.length - 1 ? true : false,
    //                 }
    //             }
    //         );


    //         return sortedHistoryOrder;
    //     }, [orderHistory]
    // );

    const dataHistoryOrder = useMemo(
        () => {
            if (packages?.length == 0) return [];

            let packHistory = packages?.find((_, idx) => {
                if (shippingId) {
                    return _?.id == shippingId
                }
                return idx == 0
            })?.packHistory

            if (!packHistory || !Array.isArray(packHistory) || packHistory?.length == 0) return [];

            return [...packHistory].sort((a, b) => a?.updated_at?.localeCompare(b?.updated_at))?.filter(_ => !!_?.pack_status)?.map((_, idx) => {
                return {
                    event_name: _?.pack_name,
                    isActiveBar: idx == packHistory?.length - 1,
                    isActive: idx == packHistory?.length - 1,
                    updated_time: _?.updated_at
                }
            })
        }, [shippingId, packages]
    );

    const currentLogistic = useMemo(() => {
        return packages?.find(pg => pg == shippingId) || packages[0]
    }, [shippingId, packages])

    return (
        <Card className="p-4" style={{ minHeight: 180 }}>
            {/* {loadingOrderHistory && <span className="spinner spinner-primary mt-8"></span>} */}
            {/* {!loadingOrderHistory && ( */}
            <div>
                <div className="pb-4" style={{ fontSize: 14, color: '#000' }}>
                    <strong>{formatMessage({ defaultMessage: 'Lịch sử' })}</strong>
                </div>

                <ul className="nav nav-tabs mb-4" id="myTab" role="tablist" >
                    {TAB_SHIPPING_HISTORY?.map((_status, index) => {
                        return (
                            <li
                                key={`order-history-${index}`}
                                className={clsx(`nav-item`, { active: tabHistory === _status?.key })}
                            >
                                <a
                                    className={clsx(`nav-link font-weight-normal`, { active: tabHistory === _status?.key })}
                                    style={{ fontSize: '1.1rem', padding: 6 }}
                                    onClick={e => {
                                        e.preventDefault();
                                        setTabHistory(_status?.key)
                                    }}
                                >
                                    {_status?.title}
                                </a>
                            </li>
                        )
                    })}
                </ul>

                {packages?.length > 1 &&
                    <div style={{ marginBottom: "24px", position: "relative" }}>
                        {packages?.length > 1 && <>
                            <div
                                style={{
                                    ..._style,
                                    left: 1,
                                }}
                                onClick={() => {
                                    let el = document.getElementById("__pkg")
                                    if (!!el) el.scrollLeft -= 100;
                                }}
                            >
                                <i style={{ flex: 'initial', fontSize: 12 }} className="fas fa-chevron-left menu-icon menu-icon-arrow"></i>
                            </div>
                            <div
                                style={{
                                    ..._style,
                                    right: 1,
                                }}
                                onClick={() => {
                                    let el = document.getElementById("__pkg")
                                    if (!!el) el.scrollLeft += 100;
                                }}
                            >
                                <i style={{ flex: 'initial', fontSize: 12 }} className="fas fa-chevron-right menu-icon menu-icon-arrow"></i>
                            </div>
                        </>}

                        <div style={{ display: 'flex', overflow: "auto", scrollBehavior: "smooth", scrollbarWidth: "none" }} id='__pkg'>
                            {packages?.map((pg, index) => {
                                return (
                                    <div
                                        key={index}
                                        onClick={() => setShippingId(pg?.id)}
                                        style={{
                                            cursor: 'pointer',
                                            padding: '3px 12px',
                                            color: 'white',
                                            borderRadius: '16px',
                                            background: (shippingId || packages[0]?.id) == pg?.id ? '#ff5629' : 'gray',
                                            marginLeft: index == 0 ? "24px" : "3px",
                                            marginRight: index == packages?.length - 1 ? "24px" : "0",
                                            textWrap: "nowrap",
                                        }}
                                    >
                                        <span>{formatMessage({ defaultMessage: 'Kiện hàng: ' })} {index + 1}</span>
                                    </div>
                                )
                            })}
                        </div>

                    </div>
                }

                {tabHistory == 'order' &&
                    <div className='d-flex flex-column'>
                        <ul className='order-history-wrapper'>
                            {dataHistoryOrder?.map((_order, idx) => (
                                <li
                                    className={clsx('order-history', {
                                        active: _order?.isActive,
                                        activeBar: _order?.isActiveBar
                                    })}
                                    key={idx}
                                >
                                    <div className='order-history-block d-flex flex-column gap-4'>
                                        <span className='order-history-title'>{_order?.event_name}</span>
                                        {!!_order?.updated_time && (
                                            <span className='order-history-time'>{dayjs(_order?.updated_time).format('HH:mm:ss DD/MM/YYYY')}</span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>}

                {tabHistory == 'shipping' &&
                    <div>
                        <div className='d-flex flex-column'>
                            <ul className='order-history-wrapper mt-2'>
                                {currentLogistic?.logisticsTrackingInfo?.map((_shipping, index) => (
                                    <li key={index}
                                        className={clsx('order-history', { active: index == packages[0]?.logisticsTrackingInfo?.length - 1, activeBar: index == packages[0]?.logisticsTrackingInfo?.length - 1 })}>
                                        <div className='order-history-block d-flex flex-column gap-4'>
                                            <span className='order-history-title' dangerouslySetInnerHTML={{ __html: _shipping?.description }} ></span>
                                            {!!_shipping?.tracking_update_time && (
                                                <span className='order-history-time'>{dayjs.unix(_shipping?.tracking_update_time).format('HH:mm:ss DD/MM/YYYY')}</span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                }
            </div>
            {/* )} */}
        </Card>
    )
};

export default memo(InfoHistory);