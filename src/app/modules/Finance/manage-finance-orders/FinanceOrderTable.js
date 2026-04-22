import React, { Fragment, memo, useState, useMemo, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';
import queryString from 'querystring';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { useMutation } from '@apollo/client';
import { formatNumberToCurrency } from '../../../../utils';
import TableCard from '../../../../ui/common/TableCard';
import { useToasts } from 'react-toast-notifications';
import { MAX_NUM, STATUS_EXPORT_BILL } from './constants';
import OrderProductRow from './OrderProductRow';
import mutate_previewInvoiceBeforePublish from '../../../../graphql/mutate_previewInvoiceBeforePublish';
import mutate_previewInvoicePublish from '../../../../graphql/mutate_previewInvoicePublish';
import LoadingDialog from '../../Products/product-edit/LoadingDialog';
import ModalDetailErpHistory from './dialogs/ModalDetailErpHistory';

dayjs.extend(duration);

const OrderCardHeader = memo(({ record, sc_stores, channels, params }) => {
    const [isCopied, setIsCopied] = useState(false);
    const [showDetail, setShowDetail] = useState(null);
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [previewInvoiceBeforePublish, { loading: loadingPreviewBefore }] = useMutation(mutate_previewInvoiceBeforePublish);
    const [previewInvoicePublish, { loading: loadingPreview }] = useMutation(mutate_previewInvoicePublish);

    const _store = sc_stores?.find(st => st.id == record.store_id);
    const _channel = channels?.find(ch => ch.code == record.connector_channel_code);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 1500);
    };

    return (
        <Fragment>
            <LoadingDialog show={loadingPreviewBefore || loadingPreview} />

            {showDetail && (
                <ModalDetailErpHistory
                    show={showDetail}
                    onHide={() => setShowDetail(false)}
                    erpHistories={record?.erpHistories || []}
                />
            )}

            <div className='d-flex align-items-center justify-content-between tw-p-4'>
                <div className='d-flex'>
                    <span className='tw-mr-4 tw-flex tw-items-center tw-gap-1'>
                        <img src={_channel?.logo_asset_url} style={{ width: 16, height: 16, objectFit: 'contain' }} alt="" />
                        <span className='ml-1'>{_store?.name}</span>
                    </span>

                    <div className='d-flex align-items-center tw-gap-1' style={{ cursor: 'pointer' }} onClick={() => {
                        if (![5, 7].includes(+params?.invoice)) {
                            window.open(`/finance/${record?.id}?is_old_order=${record?.is_old_order}`, "_blank");
                        }
                    }}>
                        <span>{formatMessage({ defaultMessage: 'Số chứng từ' })}:</span>
                        <span style={{ color: '#FE5629' }}>{([5, 7].includes(+params?.invoice) ? record?.invoice?.inv_order_ref_id : record?.code) || '--'}</span>
                    </div>
                    <OverlayTrigger overlay={<Tooltip title='#1234443241434' style={{ color: 'red' }}><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
                        <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(record?.code)} className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy"></i></span>
                    </OverlayTrigger>

                    {[5, 7].includes(+params?.invoice) && <div className='d-flex align-items-center' style={{ marginLeft: 40 }}>
                        <span>{formatMessage({ defaultMessage: 'Số chứng từ hoá đơn gốc' })}:</span>
                        <span className='ml-1' style={{ color: '#FE5629' }}>{record?.code || '--'}</span>
                    </div>}

                    <div className='d-flex align-items-center' style={{ cursor: `${record?.object_type == 1 || (record?.object_type == 2 && record?.status == "CANCELLED") ? 'pointer' : ''}`, marginLeft: '20px' }}>
                        <span>{formatMessage({ defaultMessage: 'Mã đơn hàng' })}:</span>
                        <span className='ml-1' style={{ color: '#1472FF' }} onClick={() => {
                            if (record?.object_type == 1 || (record?.object_type == 2 && record?.status == "CANCELLED")) {
                                window.open(`/orders/${record?.sc_object_id}`, "_blank");
                            }
                        }}>{record?.order_ref_id}</span>
                    </div>
                    {record?.refund == 1 && params?.tab != 2 && !params?.is_old_order && <OverlayTrigger overlay={
                        <Tooltip style={{ color: 'red' }}><span>Đơn phát sinh hoàn trả</span></Tooltip>
                    }>
                        <span style={{ cursor: 'pointer' }} className='ml-2'><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="red" className="bi bi-exclamation-triangle-fill" viewBox="0 0 16 16">
                            <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
                        </svg>
                        </span>
                    </OverlayTrigger>}
                    {record?.erpHistories?.some(erp => [2, 3].includes(erp.status)) && (
                        <span
                            style={{ color: '#FE5629', marginLeft: 4, cursor: 'pointer' }}
                            onClick={() => setShowDetail(true)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-send" viewBox="0 0 16 16">
                                <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                            </svg>
                        </span>
                    )}
                    <OverlayTrigger overlay={
                        <Tooltip title='#1234443241434' style={{ color: 'red' }}><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>
                    }>
                        <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(record?.order_ref_id)} className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy"></i></span>
                    </OverlayTrigger>
                </div>
                <div className='d-flex align-items-center'>
                    {(record?.object_type == 1 || (record?.object_type == 2 && record?.status !== "RETURNED")) && <span className='mr-4 fs-14'>
                        {formatMessage({ defaultMessage: 'Thời gian đặt đơn' })}:   {!!record?.order_at ? dayjs(record?.order_at * 1000).format('DD/MM/YYYY HH:mm ') : '--'}
                    </span>}

                    {(record?.object_type == 2 && record?.status == "RETURNED") &&
                        <span className='mr-4 fs-14'>
                            {formatMessage({ defaultMessage: 'Thời gian tạo hoàn' })}: {!!record?.reverse_request_time ? dayjs(record?.reverse_request_time * 1000).format('DD/MM/YYYY HH:mm ') : '--'}
                        </span>}
                    <i className={"far fa-eye text-primary cursor-pointer"} onClick={async () => {
                        if ([1].includes(+record?.invoice_status)) {
                            let { data } = await previewInvoiceBeforePublish({
                                variables: {
                                    finance_order_id: record?.id
                                }
                            });
                            if (data?.previewInvoiceBeforePublish?.success) {
                                window.open(data?.previewInvoiceBeforePublish?.data, '_blank');
                            } else {
                                addToast(data?.previewInvoiceBeforePublish?.message, { appearance: 'error' });
                            }
                        } else if ([2, 3, 4].includes(+record?.invoice_status)) {
                            let { data } = await previewInvoicePublish({
                                variables: {
                                    finance_order_id: record?.id,
                                    is_root: 0
                                }
                            });
                            if (data?.previewInvoicePublish?.success) {
                                window.open(data?.previewInvoicePublish?.data, '_blank');
                            } else {
                                addToast(data?.previewInvoicePublish?.message, { appearance: 'error' });
                            }
                        }
                    }}></i>
                </div>
            </div>
        </Fragment>
    );
});

const InvoiceStatusCell = memo(({ record, params }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [previewInvoicePublish] = useMutation(mutate_previewInvoicePublish);

    const invoiceInfo = record?.invoice;
    const viewStatusIcon = STATUS_EXPORT_BILL?.find(({ status }) => status == record?.invoice_status);

    return (
        <div className='d-flex flex-column'>
            <span>
                <div>{['me_invoice', 'bkav']?.includes(invoiceInfo?.inv_type) ? formatMessage({ defaultMessage: "Số hóa đơn" }) : formatMessage({ defaultMessage: "Mã tra cứu" })}:</div>
                {!['me_invoice', 'bkav']?.includes(invoiceInfo?.inv_type) && <div>{invoiceInfo?.inv_transaction_id ? invoiceInfo?.inv_transaction_id : '--'}</div>}
                {!!['me_invoice', 'bkav']?.includes(invoiceInfo?.inv_type) && <div>{invoiceInfo?.inv_no ? invoiceInfo?.inv_no : '--'}</div>}
            </span>
            {[5, 7].includes(+params?.invoice) && <span>
                <div>{formatMessage({ defaultMessage: "Số hóa đơn hoá đơn gốc" })}:</div>
                <div className='cursor-pointer' onClick={async () => {
                    let { data } = await previewInvoicePublish({
                        variables: {
                            finance_order_id: record?.id,
                            is_root: 1
                        }
                    });
                    if (data?.previewInvoicePublish?.success) {
                        window.open(data?.previewInvoicePublish?.data, '_blank');
                    } else {
                        addToast(data?.previewInvoicePublish?.message, { appearance: 'error' });
                    }
                }}>{invoiceInfo?.org_inv_no ? invoiceInfo?.org_inv_no : '--'}</div>
            </span>}
            {!!record?.invc_exported && <>
                {record?.object_type == 1 ? (
                    <span>
                        <div>{formatMessage({ defaultMessage: "Thời gian xuất" })}:</div>
                        {!['me_invoice', 'bkav']?.includes(invoiceInfo?.inv_type) && <div>{invoiceInfo?.created_at ? dayjs(invoiceInfo?.created_at).format('DD/MM/YYYY HH:mm') : '--'}</div>}
                        {!!['me_invoice', 'bkav']?.includes(invoiceInfo?.inv_type) && <div>{(invoiceInfo?.inv_date || invoiceInfo?.created_at) ? dayjs(invoiceInfo?.inv_date || invoiceInfo?.created_at).format('DD/MM/YYYY HH:mm') : '--'}</div>}
                    </span>
                ) : (
                    <span>
                        <div>{formatMessage({ defaultMessage: "Trạng thái" })}:</div>
                        <div>{viewStatusIcon?.label ? formatMessage(viewStatusIcon?.label) : '--'}</div>
                    </span>
                )}
                <span>
                    <div>{formatMessage({ defaultMessage: "Ký hiệu hoá đơn" })}:</div>
                    <div>{invoiceInfo?.symbol_code || '--'}</div>
                </span>
            </>}
        </div>
    );
});

const ProductCell = memo(({ record, maxVisibleItems, isExpanded, onToggleExpand }) => {
    const { formatMessage } = useIntl();
    const items = record?.productSmeItems || [];
    const canExpand = items.length > maxVisibleItems;
    const visible = items.slice(0, (canExpand && !isExpanded) ? maxVisibleItems : items.length);

    return (
        <div className='tw-flex tw-flex-col tw-gap-4'>
            {visible.map((item, index) => {
                const length = (canExpand && !isExpanded) ? maxVisibleItems : items.length;
                const isBorder = index + 1 !== length;
                return (
                    <Fragment key={index}>
                        <OrderProductRow
                            isCombo={!!item?.is_combo}
                            id={record?.sc_object_id}
                            item={item}
                            isBorder={isBorder}
                        />
                    </Fragment>
                );
            })}
            {canExpand && (
                <a
                    className='d-flex flex-column tw-w-full tw-cursor-pointer'
                    style={{ color: '#666' }}
                    onClick={e => {
                        e.preventDefault();
                        onToggleExpand();
                    }}
                >
                    <span
                        style={{
                            height: 1,
                            borderTop: '1px dotted rgba(0,0,0,0.2)',
                            width: '100%',
                            marginBottom: 4,
                        }}
                    />
                    <span className='d-flex align-items-center justify-content-between'>
                        <span className='font-weight-normal'>
                            {isExpanded ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                        </span>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', flexShrink: 0, marginLeft: 4 }}
                        >
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </span>
                </a>
            )}
        </div>
    );
});

const ERROR_BANNER_STYLE = {
    padding: '12px 16px',
    color: '#000000',
    background: '#FFF2F0',
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    wordBreak: 'break-word',
};

const FinanceOrderTable = memo(({
    ids = [],
    setIds,
    dataCount,
    data = [],
    loadingListFinanceOrder,
    loading,
    error,
    channels = [],
    sc_stores = [],
    refetch,
    page,
    limit,
    maxVisibleItems = 3,
    stickyHeaderTop,
}) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { addToast } = useToasts();
    const [expandedCards, setExpandedCards] = useState({});

    const totalPage = Math.ceil((dataCount || 0) / limit);

    const toggleExpand = useCallback((cardId) => {
        setExpandedCards(prev => ({ ...prev, [cardId]: !prev[cardId] }));
    }, []);

    const selectedRowKeys = useMemo(() => ids.map(item => item.id), [ids]);

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
            dataIndex: 'productSmeItems',
            key: 'product',        
            render: (_, record) => (
                <ProductCell
                    record={record}
                    maxVisibleItems={maxVisibleItems}
                    isExpanded={expandedCards[record.id]}
                    onToggleExpand={() => toggleExpand(record.id)}
                />
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Tiền thanh toán' }),
            dataIndex: 'sum_paid_price',
            key: 'sum_paid_price',
            align: 'right',
            width: 140,
            render: (val, record) => (
                <div className='d-flex flex-column'>
                    <div className="pb-2">{formatNumberToCurrency(val)} đ</div>
                    <div>{record?.payment_method || ''}</div>
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Giá vốn' }),
            dataIndex: 'sum_cost_price',
            key: 'sum_cost_price',
            align: 'right',
            width: 145,
            render: (val) => <span>{formatNumberToCurrency(val)} đ</span>,
        },
        {
            title: formatMessage({ defaultMessage: 'Chiết khấu' }),
            dataIndex: 'sum_discount',
            key: 'sum_discount',
            align: 'right',
            width: 140,
            render: (val) => <span>{formatNumberToCurrency(val)} đ</span>,
        },
        {
            title: formatMessage({ defaultMessage: 'Thông tin đơn' }),
            key: 'order_info',
            width: 145,
            render: (_, record) => (
                <div>
                    <span>{record?.statusName}</span>
                    <div className='mt-2'> {formatMessage({ defaultMessage: "Tên người mua: " })} {record?.customer?.username || record?.customer_username || record?.customer_fullname}</div>
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái hoá đơn ' }),
            key: 'invoice_status',
            width: 150,
            render: (_, record) => (
                <InvoiceStatusCell record={record} params={params} />
            ),
        },
    ], [formatMessage, maxVisibleItems, expandedCards, toggleExpand, params]);

    const renderCardTitle = useCallback((record) => (
        <OrderCardHeader
            record={record}
            sc_stores={sc_stores}
            channels={channels}
            params={params}
        />
    ), [sc_stores, channels, params]);

    const renderCardFooter = useCallback((record) => {
        const hasVerifyError = record?.verify_status == 3;
        const hasReturnOrder = record?.count_return_order > 1;
        const hasInvoiceError = !!record?.invoice?.inv_error;
        if (!hasVerifyError && !hasInvoiceError && !hasReturnOrder) return null;

        return (
            <>
                {hasVerifyError && (
                    <div style={ERROR_BANNER_STYLE}>{record?.verify_message}</div>
                )}
                {hasReturnOrder && (
                    <div style={ERROR_BANNER_STYLE}>{formatMessage({ defaultMessage: 'Đơn hoàn trả bị tách kiện' })}</div>
                )}
                {hasInvoiceError && (
                    <div style={ERROR_BANNER_STYLE}>
                        {formatMessage({ defaultMessage: 'Lỗi: ' })} {record?.invoice?.inv_error}
                    </div>
                )}
            </>
        );
    }, [formatMessage]);

    const rowSelection = useMemo(() => ({
        selectedRowKeys,
        onChange: (keys) => {
            if (!setIds) return;
            const currentKeys = ids.map(item => item.id);
            const added = keys.filter(k => !currentKeys.includes(k));
            const removed = currentKeys.filter(k => !keys.includes(k));

            let newIds = ids.filter(item => !removed.includes(item.id));

            for (const key of added) {
                if (newIds.length < MAX_NUM) {
                    const order = data.find(d => d.id === key);
                    if (order) {
                        newIds.push({ ...order, isLoading: true, message: '' });
                    }
                } else {
                    addToast(formatMessage({ defaultMessage: 'Chỉ chọn tối đa {count} phần tử' }, { count: MAX_NUM }), { appearance: 'error' });
                    break;
                }
            }

            setIds(newIds);
        },
        getCheckboxProps: () => ({
            disabled: loadingListFinanceOrder,
        }),
    }), [selectedRowKeys, ids, data, setIds, loadingListFinanceOrder, addToast, formatMessage]);

    return (
        <TableCard            
            columns={columns}
            data={data}
            rowKey="id"
            tableLayout="fixed"
            cardTitle={renderCardTitle}
            cardFooter={renderCardFooter}
            rowSelection={rowSelection}
            loading={loading || loadingListFinanceOrder}
            error={error}
            stickyHeaderTop={stickyHeaderTop}
            style={{ minHeight: 300 }}
            errorContent={
                <div className="w-100 text-center mt-8" style={{ position: 'absolute' }}>
                    <div className="d-flex flex-column justify-content-center align-items-center">
                        <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
                        <p className="mb-6">{formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}</p>
                        <button
                            className="btn btn-primary btn-elevate"
                            style={{ width: 100 }}
                            onClick={e => {
                                e.preventDefault();
                                refetch();
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Tải lại' })}
                        </button>
                    </div>
                </div>
            }
            emptyText={
                <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
                    <span className="tw-text-gray-400">
                        {formatMessage({ defaultMessage: 'Không tìm thấy đơn hàng phù hợp' })}
                    </span>
                </div>
            }
            pagination={{
                page,
                totalPage,
                loading,
                limit,
                totalRecord: dataCount,
                count: data?.length,
                basePath: '/finance/manage-finance-order',
            }}
        />
    );
});

export default FinanceOrderTable;
