import React, { Fragment, memo, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client';
import mutate_scRetryExportOrder from '../../../../graphql/mutate_scRetryExportOrder';
import { useToasts } from "react-toast-notifications";
import { AssignmentOutlined, AssignmentReturned } from '@material-ui/icons';
import query_co_get_job_tracking_export_order from '../../../../graphql/query_co_get_job_tracking_export_order';
import { useIntl } from "react-intl";
import { TYPE_ORDER_PAYMENT_EXPORT } from '../OrderUIHelpers';

export default memo(({ dataStore, order, op_connector_channels }) => {
    const _createdat = dayjs(order.created_at);
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [showAll, setShowAll] = useState(false);
    const [retrying, setRetrying] = useState(false);

    const [mutateRetryExportOrder] = useMutation(mutate_scRetryExportOrder, {
        refetchQueries: ['job_tracking_export_order'],
        onCompleted: async (data) => {
            if (data?.scRetryExportOrder?.success === 1) {
                addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất lại đơn hàng thành công' }), {
                    appearance: 'success',
                });
                setRetrying(false);
                refetchTracking();
            } else {
                addToast(
                    data?.scRetryExportOrder?.message ||
                    formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng không thành công' }),
                    { appearance: 'error' }
                );
                setRetrying(false);
            }
        },
        onError: (error) => {
            addToast(
                error.message ||
                formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng không thành công' }),
                { appearance: 'error' }
            );
            setRetrying(false);
        },
    });

    const handleRetryExportOrder = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setRetrying(true);
        mutateRetryExportOrder({ variables: { id: order.id } });
    };

    const mapChannel = useMemo(() => {
        const m = {};
        op_connector_channels?.forEach((_) => {
            m[_?.code] = _?.logo_asset_url;
        });
        return m;
    }, [op_connector_channels]);

    const mapStore = useMemo(() => {
        const m = {};
        dataStore?.forEach((_) => {
            m[_?.id] = _;
        });
        return m;
    }, [dataStore]);

    const { data: dataItem, startPolling, stopPolling, refetch: refetchTracking } = useQuery(query_co_get_job_tracking_export_order, {
        variables: { id: order.id },
        fetchPolicy: 'network-only',
        notifyOnNetworkStatusChange: true,
    });

    const status = dataItem?.co_get_job_tracking_export_order?.status ?? order.status;
    const link_file_export =
        dataItem?.co_get_job_tracking_export_order?.link_file_export ?? order.link_file_export;

    useEffect(() => {
        if (status === 0) {
            startPolling(3000);
        } else {
            stopPolling();
        }
        return () => stopPolling();
    }, [status, startPolling, stopPolling]);

    useEffect(() => {
        if (status === 1 && link_file_export) {
            refetchTracking();
        }
    }, [status, link_file_export, refetchTracking]);

    const [time_from, time_to, stores] = useMemo(() => {
        const paramPayload = order?.params_payload ? JSON.parse(order?.params_payload) : {};
        const time_from = paramPayload?.time_from;
        const time_to = paramPayload?.time_to;
        const list_store = (paramPayload?.list_store ?? [null])
            ?.map((s) => {
                if (!!s) {
                    if (typeof s == 'number') {
                        const _store = mapStore[s];
                        const _channel = mapChannel[_store?.connector_channel_code];
                        return {
                            name_store: _store?.name,
                            id: _store?.id,
                            connector_channel_code: _store?.connector_channel_code,
                            logo_asset_url: _channel,
                        };
                    } else if (typeof s == 'object') {
                        const _channel = mapChannel[s?.connector_channel_code];
                        return {
                            ...s,
                            logo_asset_url: _channel,
                        };
                    }
                }
                return dataStore
                    ?.map((_store) => {
                        if (_store?.status == 1) {
                            const _channel = mapChannel[_store?.connector_channel_code];
                            return {
                                name_store: _store?.name,
                                id: _store?.id,
                                connector_channel_code: _store?.connector_channel_code,
                                logo_asset_url: _channel,
                            };
                        }
                        return null;
                    })
                    ?.filter((_) => _);
            })
            ?.flat();
        return [time_from, time_to, list_store];
    }, [order, mapStore, mapChannel]);

    const store = useMemo(() => {
        if (!stores) return 'N/A';
        if (stores.length === 0) return 'N/A';

        if (stores.length === 1) {
            return stores.map((__store, idx) => (
                <div key={`idx---${idx}`} className="mt-2 mb-2">
                    <img src={__store?.logo_asset_url} style={{ width: 20, height: 20, marginRight: 8 }} />
                    {__store?.name_store}
                </div>
            ));
        }

        if (!showAll) {
            return (
                <>
                    <div className="mt-2 mb-2">
                        <AssignmentOutlined /> {formatMessage({ defaultMessage: 'Nhiều gian hàng' })}
                    </div>
                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowAll(true);
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Xem thêm' })}
                    </a>
                </>
            );
        }

        return (
            <>
                {stores.map((__store, idx) => (
                    <div key={`idx---${idx}`} className="mt-2 mb-2">
                        <img src={__store?.logo_asset_url} style={{ width: 20, height: 20, marginRight: 8 }} />
                        {__store?.name_store}
                    </div>
                ))}
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAll(false);
                    }}
                >
                    {formatMessage({ defaultMessage: 'Thu gọn' })}
                </a>
            </>
        );
    }, [showAll, stores]);

    const functionType = () => {
        if (order.type == TYPE_ORDER_PAYMENT_EXPORT) {
            return (<span>{formatMessage({ defaultMessage: 'Thanh toán' })}</span>)
        }
        return (<span>{formatMessage({ defaultMessage: 'Đơn hàng' })}</span>)
    }

    return (
        <Fragment>
            <tr>
                <td>{store}</td>
                <td style={{ whiteSpace: 'pre-wrap' }}>
                    <button
                        style={{ cursor: 'pointer', backgroundColor: 'transparent', border: 'none', color: '#ff5629' }}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            window.open(`/orders/gift-giving-rules/edit/${order.giftCampaign?.id}`);
                        }}
                    >
                        {order.giftCampaign?.name || ' '}
                    </button>
                </td>
                <td>{functionType()}</td>
                <td>{order.total_order}</td>
                <td style={{ whiteSpace: 'pre-wrap', textAlign: 'center' }}>
                    {`${_createdat.format('DD/MM/YYYY')}\n${_createdat.format('HH:mm')}`}
                </td>
                <td>
                    {status == 1
                        ? formatMessage({ defaultMessage: 'Thành công' })
                        : status == 2
                            ? formatMessage({ defaultMessage: 'Lỗi' })
                            : formatMessage({ defaultMessage: 'Đang xử lý' })}
                </td>
                <td>
                    {!!link_file_export ? (
                        <span
                            className="btn btn-primary cursor-pointer"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                fetch(link_file_export).then((response) => {
                                    response.blob().then((blob) => {
                                        const fileURL = window.URL.createObjectURL(blob);
                                        let alink = document.createElement('a');
                                        alink.href = fileURL;
                                        alink.download = order?.file_name;
                                        alink.click();
                                    });
                                });
                            }}
                        >
                            <AssignmentReturned /> {formatMessage({ defaultMessage: 'Tải file' })}
                        </span>
                    ) : status == 2 ? (
                        <span
                            className="cursor-pointer"
                            style={{ color: '#ff5629' }}
                            onClick={!retrying ? handleRetryExportOrder : undefined}
                        >
                            {retrying
                                ? <span className="spinner spinner-primary"></span>
                                : formatMessage({ defaultMessage: 'Thử lại' })}
                        </span>
                    ) : (
                        ''
                    )}
                </td>
            </tr>
        </Fragment>
    );
});
