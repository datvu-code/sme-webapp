import React, { Fragment, memo, useState, useMemo, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';
import queryString from 'querystring';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Tooltip as TooltipUI } from '../../../../ui/common/Tooltip';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import SVG from 'react-inlinesvg';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { formatNumberToCurrency } from '../../../../utils';
import TableCard from '../../../../ui/common/TableCard';
import { PackStatusName } from '../OrderStatusName';
import { STATUS_PACK_TAB } from '../OrderUIHelpers';
import { SOURCE } from '../source';
import { CHANNEL_SHOPEE, CHANNEL_TIKTOK } from '../../../../constants';
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper';
import OrderProductRow from './OrderProductRow';
import OrderSmeProductRow from './OrderSmeProductRow';
import RowAction from './RowAction';
import ModalPackPreparingGoods from '../dialog/ModalPackPreparingGoods';
import ModalReadyToDeliver from '../dialog/ModalReadyToDeliver';
import HtmlPrint from '../HtmlPrint';
import { InfoIcon } from '../../../../ui/icons';
import { Alert } from '@/ui/common';

dayjs.extend(duration);

function getPackStatusInfo(orderPack) {
    const _order = orderPack?.order;
    return PackStatusName(
        orderPack?.pack_status,
        _order?.status,
        orderPack?.pack_status == 'pending' && !!_order?.shipment_param_need_load
    );
}

const STATUS_COLORS = {
    pending: '#FFA500',
    waiting_for_packing: '#FF4500',
    packing: '#5e7e1b',
    packed: '#35955b',
    wait_shipping_carrier: '#171c72',
    shipped: '#3699ff',
    shipping: '#913f92',
    completed: '#03a84e',
    in_cancel: '#0a4968',
    cancelled: '#808080',
};

const OrderCardHeader = memo(({
    record,
    sc_stores,
    op_connector_channels,
    params,
    addTag,
    setDataSmeNote,
}) => {
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl();

    const _order = record?.order;
    const _store = sc_stores?.find(st => st.id == record?.store_id);
    const _channel = op_connector_channels?.find(ch => ch.code == record?.connector_channel_code);
    const { status, pack_status } = getPackStatusInfo(record);
    const statusColor = STATUS_COLORS[pack_status] || '#000';

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 1500);
    };

    const onSetSmeNote = (edit = false, isView = false) => setDataSmeNote({
        id: _order?.id,
        smeNote: _order?.sme_note,
        edit,
        isView,
    });

    return (
        <div className='d-flex align-items-center justify-content-between tw-p-4'>
            <div className='d-flex align-items-center'>
                <span className='d-flex align-items-center'>
                    {!!_channel?.logo_asset_url && (
                        <img
                            src={_channel?.logo_asset_url}
                            className='mr-1'
                            style={{ width: 16, height: 16, objectFit: 'contain' }}
                            alt=""
                        />
                    )}
                    <span>{_store?.name}</span>
                </span>

                <span className='tw-mx-2' style={{ color: 'rgba(0,0,0,0.25)' }}>|</span>

                <span
                    style={{ cursor: 'pointer' }}
                    onClick={() => window.open(`/orders/${_order?.id}`, '_blank')}
                >
                    {`${formatMessage({ defaultMessage: 'Mã đơn hàng' })}: ${_order?.ref_id}`}
                </span>
                <OverlayTrigger
                    overlay={
                        <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                            <span>{isCopied ? 'Đã sao chép' : 'Sao chép'}</span>
                        </Tooltip>
                    }
                >
                    <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(_order?.ref_id)} className='ml-2'>
                        <i style={{ fontSize: 12 }} className="far fa-copy" />
                    </span>
                </OverlayTrigger>

                {!!_order?.ref_gsgn && (
                    <>
                        &nbsp;|&nbsp;
                        <span style={{ cursor: 'pointer' }}>
                            {`${formatMessage({ defaultMessage: 'Mã đặt đơn' })}: ${_order?.ref_gsgn}`}
                        </span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                                    <span>{isCopied ? 'Đã sao chép' : 'Sao chép'}</span>
                                </Tooltip>
                            }
                        >
                            <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(_order?.ref_gsgn)} className='ml-2'>
                                <i style={{ fontSize: 12 }} className="far fa-copy" />
                            </span>
                        </OverlayTrigger>
                    </>
                )}

                {!!record?.pack_no && (
                    <span className='ml-2 text-primary'>({`Kiện ${record?.pack_no}`})</span>
                )}

                {_order?.source == SOURCE.MANUAL && (
                    <div className='ml-4'>
                        <OverlayTrigger
                            overlay={
                                <Tooltip title='Đơn thủ công' style={{ color: 'red' }}>
                                    <span>{formatMessage({ defaultMessage: 'Đơn thủ công' })}</span>
                                </Tooltip>
                            }
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="text-primary bi bi-hand-index" viewBox="0 0 16 16">
                                <path d="M6.75 1a.75.75 0 0 1 .75.75V8a.5.5 0 0 0 1 0V5.467l.086-.004c.317-.012.637-.008.816.027.134.027.294.096.448.182.077.042.15.147.15.314V8a.5.5 0 1 0 1 0V6.435l.106-.01c.316-.024.584-.01.708.04.118.046.3.207.486.43.081.096.15.19.2.259V8.5a.5.5 0 0 0 1 0v-1h.342a1 1 0 0 1 .995 1.1l-.271 2.715a2.5 2.5 0 0 1-.317.991l-1.395 2.442a.5.5 0 0 1-.434.252H6.035a.5.5 0 0 1-.416-.223l-1.433-2.15a1.5 1.5 0 0 1-.243-.666l-.345-3.105a.5.5 0 0 1 .399-.546L5 8.11V9a.5.5 0 0 0 1 0V1.75A.75.75 0 0 1 6.75 1M8.5 4.466V1.75a1.75 1.75 0 1 0-3.5 0v5.34l-1.2.24a1.5 1.5 0 0 0-1.196 1.636l.345 3.106a2.5 2.5 0 0 0 .405 1.11l1.433 2.15A1.5 1.5 0 0 0 6.035 16h6.385a1.5 1.5 0 0 0 1.302-.756l1.395-2.441a3.5 3.5 0 0 0 .444-1.389l.271-2.715a2 2 0 0 0-1.99-2.199h-.581a5 5 0 0 0-.195-.248c-.191-.229-.51-.568-.88-.716-.364-.146-.846-.132-1.158-.108l-.132.012a1.26 1.26 0 0 0-.56-.642 2.6 2.6 0 0 0-.738-.288c-.31-.062-.739-.058-1.05-.046zm2.094 2.025" />
                            </svg>
                        </OverlayTrigger>
                    </div>
                )}
            </div>

            <div className='d-flex align-items-center'>
                {!!record?.tags?.length && (
                    <div
                        style={{ cursor: 'pointer' }}
                        className='mx-2'
                        onClick={() => addTag([record])}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ff5629" className="bi bi-tag-fill" viewBox="0 0 16 16">
                            <path d="M2 1a1 1 0 0 0-1 1v4.586a1 1 0 0 0 .293.707l7 7a1 1 0 0 0 1.414 0l4.586-4.586a1 1 0 0 0 0-1.414l-7-7A1 1 0 0 0 6.586 1zm4 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
                        </svg>
                    </div>
                )}
                {!!_order?.sme_note && (
                    <div
                        style={{ cursor: 'pointer' }}
                        onClick={() => onSetSmeNote(true, !['READY_TO_SHIP', 'PENDING'].includes(_order?.status))}
                        className='mx-2'
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff5629" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-square-more">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            <path d="M8 10h.01" /><path d="M12 10h.01" /><path d="M16 10h.01" />
                        </svg>
                    </div>
                )}

                <span className='fs-14'>
                    {formatMessage({ defaultMessage: 'Đặt lúc' })}: {dayjs(_order?.order_at * 1000).format('DD/MM/YYYY HH:mm ')}
                </span>
                {params?.type !== 'connector_channel_error' && (
                    <Fragment>
                        <span className='tw-mx-2' style={{ color: 'rgba(0,0,0,0.25)' }}>|</span>
                        <span
                            className='fs-12'
                            style={{
                                color: '#fff',
                                backgroundColor: statusColor,
                                fontWeight: 'bold',
                                padding: '4px 8px',
                                borderRadius: '4px',
                            }}
                        >
                            {formatMessage(status)}
                        </span>
                    </Fragment>
                )}
            </div>
        </div>
    );
});

const ProductCell = memo(({
    record,
    smeVariants,
    loadingSmeVariant,
    isExpanded,
    onToggleExpand,
    maxVisibleItems = 3,
}) => {
    const { formatMessage } = useIntl();
    const _order = record?.order;
    const _orderItems = record?.orderItems;
    const canExpand = _orderItems?.length > maxVisibleItems;
    const visible = _orderItems?.slice(0, (canExpand && !isExpanded) ? maxVisibleItems : _orderItems?.length);

    return (
        <div className='tw-flex tw-flex-col tw-gap-4'>
            {visible?.map((item, index) => {
                const length = (canExpand && !isExpanded) ? maxVisibleItems : _orderItems?.length;
                const isBorder = index + 1 !== length;
                const smeVariant = smeVariants?.find(v => v?.id == item?.sme_variant_id);

                return (
                    <Fragment key={index}>
                        {(_order?.source != SOURCE.MANUAL && _order?.source != SOURCE.SOCIAL && _order?.source != SOURCE.POS) ? (
                            <OrderProductRow
                                refProductId={item.ref_product_id}
                                ref_variant_id={item.ref_variant_id}
                                isGift={item?.is_gift}
                                connector_channel_code={item.connector_channel_code}
                                product_name={item.product_name}
                                variant_name={item.variant_name}
                                errOrder={item.warehouse_error_message || null}
                                variant_image={item.variant_image}
                                sme_variant_id={item.sme_variant_id}
                                smeVariant={smeVariant}
                                sc_variant_id={item.sc_variant_id}
                                variant_sku={item.variant_sku}
                                quantity_purchased={item.quantity_purchased}
                                ref_store_id={_order?.ref_store_id}
                                isBorder={isBorder}
                            />
                        ) : (
                            <OrderSmeProductRow
                                errOrder={item.warehouse_error_message || null}
                                isBorder={isBorder}
                                isGift={item?.is_gift}
                                loadingSmeVariant={loadingSmeVariant}
                                quantity_purchased={item.quantity_purchased}
                                smeVariant={smeVariant}
                            />
                        )}
                    </Fragment>
                );
            })}
            {canExpand && (
                <a
                    className='d-flex flex-column tw-px-4 tw-pb-4 tw-w-full tw-cursor-pointer'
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
                            {isExpanded
                                ? formatMessage({ defaultMessage: 'Thu gọn' })
                                : formatMessage({ defaultMessage: 'Xem thêm' })}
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

const OrderTableCard = memo(({
    setDataSmeNote,
    setStoreDisconnect,
    setIds, ids,
    coReloadOrder, dataPackages,
    error, loading, refetch,
    page, limit, dataSmeWarehouse,
    dataScWareHouse,
    onCreateLogisticOrder,
    onCancelOrder, onUpdateTrackingNumber,
    onPrepareManualPackage, onConfirmDelivery,
    onRetryShipPackage, onReloadOrderShipmentParam,
    dataStore, onHandleBuyerCancellationPackage,
    onShipManualOrder, smeVariants,
    loadingSmeVariant,
    onApproveOrder,
    addTag,
    onSetPackageNotPackedProcessed,
    stickyHeaderTop,
}) => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const [dataOrder, setDataOrder] = useState(null);
    const [openModal, setOpenModal] = useState(null);
    const [html, setHtml] = useState(false);
    const [namePrint, setNamePrint] = useState('');
    const [expandedCards, setExpandedCards] = useState({});

    const data = dataPackages?.scGetPackages || [];
    const totalRecord = dataPackages?.scPackageAggregate?.count || 0;
    const totalPage = Math.ceil(totalRecord / limit);

    const toggleExpand = useCallback((cardId) => {
        setExpandedCards(prev => ({ ...prev, [cardId]: !prev[cardId] }));
    }, []);

    const selectedRowKeys = useMemo(() => ids.map(item => item.id), [ids]);

    const showCheckbox = useMemo(() => {
        return params?.list_source != SOURCE.MANUAL ||
            ['pending', 'ready_to_ship', 'shipped', 'shipping', 'packed', 'packing', 'pickup_retry', 'warehouse_error', 'warning_not_packed'].includes(params?.type);
    }, [params?.list_source, params?.type]);

    const sc_stores = dataStore?.sc_stores || [];
    const op_connector_channels = dataStore?.op_connector_channels || [];

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
            key: 'product',            
            width: '30%',
            render: (_, record) => (
                <ProductCell
                    record={record}
                    smeVariants={smeVariants}
                    loadingSmeVariant={loadingSmeVariant}
                    isExpanded={expandedCards[record.id]}
                    onToggleExpand={() => toggleExpand(record.id)}
                />
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Tổng tiền' }),
            key: 'total_price',
            width: '12%',
            render: (_, record) => {
                const _order = record?.order;
                return (
                    <div className='d-flex flex-column'>
                        <div className="pb-2">{formatNumberToCurrency(_order?.paid_price)} đ</div>
                        <div>{_order?.payment_method || ''}</div>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Kho xử lý' }),
            key: 'warehouse',
            width: '12%',
            render: (_, record) => {
                const _store = sc_stores.find(st => st.id == record?.store_id);
                const scWarehouse = dataScWareHouse?.scGetWarehouses
                    ?.filter(wh => wh?.warehouse_type == 1)
                    ?.find(wh => wh?.id == record?.sc_warehouse_id);
                const smeWarehouse = dataSmeWarehouse?.smeWarehouse?.data
                    ?.find(wh => wh?.id == record?.sme_warehouse_id);

                return (
                    <div className='d-flex flex-column'>
                        <span className='mb-2'>{smeWarehouse?.name || '--'}</span>
                        {!!_store?.enable_multi_warehouse && (
                            <div className='d-flex flex-column'>
                                <span className='text-secondary-custom'>
                                    {formatMessage({ defaultMessage: 'Kho kênh bán:' })}
                                </span>
                                <span>{scWarehouse?.warehouse_name || '--'}</span>
                            </div>
                        )}
                        {!!record?.sf_session_pick_id && (
                            <div className='d-flex flex-column'>
                                <span className='text-secondary-custom'>
                                    {formatMessage({ defaultMessage: 'DS xử lý:' })}
                                </span>
                                <span
                                    className='cursor-pointer'
                                    style={{ color: '#0962f3' }}
                                    onClick={() => window.open(`/orders/fulfillment/${record?.sf_session_pick_id}`, '_blank')}
                                >
                                    {record?.sessionPickup?.code || '--'}
                                </span>
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Xử lý' }),
            key: 'handle',
            width: '14%',
            render: (_, record) => {
                const _order = record?.order;
                const { pack_status } = getPackStatusInfo(record);
                const tts_expired = _order?.tts_expired;
                const shipped_at = _order?.shipped_at;
                const expiring_soon = _order?.expiring_soon;
                const printStatus = record?.print_status;
                const rts_sla_time = _order?.rts_sla_time;
                const channel = _order?.connector_channel_code;

                return (
                    <div>
                        {['creating', 'waiting_for_packing', 'pending', 'packing', 'packed', 'cancelled'].includes(pack_status) && (
                            <div>
                                {tts_expired ? (
                                    tts_expired - dayjs().unix() > 0 ? (
                                        expiring_soon ? (
                                            <div style={{ color: 'F80D0D' }}>
                                                <span style={{ color: '#f5222d', fontWeight: 'bold' }}>
                                                    {formatMessage({ defaultMessage: 'Rủi ro giao hàng trễ' })}
                                                </span>
                                                <TooltipWrapper note={
                                                    <div>
                                                        <span className='text-primary'>{formatMessage({ defaultMessage: 'Còn lại' })}: </span>
                                                        {Math.floor((tts_expired - dayjs().unix()) / 3600)} {formatMessage({ defaultMessage: 'giờ' })}{' '}
                                                        {Math.floor(((tts_expired - dayjs().unix()) % 3600) / 60)} {formatMessage({ defaultMessage: 'phút' })}
                                                    </div>
                                                }>
                                                    <img style={{ cursor: 'pointer', marginLeft: '4px' }} src={toAbsoluteUrl("/media/warningsvg.svg")} alt="" />
                                                </TooltipWrapper>
                                            </div>
                                        ) : (
                                            <div>
                                                {formatMessage({ defaultMessage: 'Còn lại' })}:
                                                <span className='text-primary'>
                                                    {' '}{Math.floor((tts_expired - dayjs().unix()) / 3600)} {formatMessage({ defaultMessage: 'giờ' })}{' '}
                                                    {Math.floor(((tts_expired - dayjs().unix()) % 3600) / 60)} {formatMessage({ defaultMessage: 'phút' })}
                                                </span>
                                            </div>
                                        )
                                    ) : (
                                        <div>
                                            {formatMessage({ defaultMessage: 'Còn lại' })}: <span className='text-primary'>{formatMessage({ defaultMessage: 'Quá hạn' })}</span>
                                        </div>
                                    )
                                ) : '--'}
                            </div>
                        )}

                        <p className='d-flex align-items-center tw-my-1'>
                            <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Giao trước' })}</span>
                            <TooltipUI content={formatMessage({ defaultMessage: 'Thời gian muộn nhất để giao kiện hàng cho đơn vị vận chuyển' })}>
                                <InfoIcon className="fs-14 mx-1 text-secondary-custom" />
                            </TooltipUI>
                        </p>
                        <span>{tts_expired ? dayjs(tts_expired * 1000).format('DD/MM/YYYY HH:mm') : '--'}</span>

                        {_order?.source != SOURCE.MANUAL && (
                            <>
                                <p className='d-flex align-items-center tw-my-1'>
                                    <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'CBH trước' })}</span>
                                    <TooltipUI
                                        content={
                                            channel == CHANNEL_SHOPEE
                                                ? formatMessage({ defaultMessage: 'Đơn hàng sẽ bị tính trễ nếu bạn không Chuẩn bị hàng trước hạn này' })
                                                : formatMessage({ defaultMessage: 'Đơn hàng sẽ tự động bị huỷ nếu bạn không Chuẩn bị hàng trước hạn này' })
                                        }
                                    >
                                        <InfoIcon className="fs-14 mx-1 text-secondary-custom" />
                                    </TooltipUI>
                                </p>
                                <span>{rts_sla_time ? dayjs(rts_sla_time * 1000).format('DD/MM/YYYY HH:mm') : '--'}</span>
                            </>
                        )}

                        {['shipped', 'shipping', 'completed'].includes(pack_status) && (
                            <>
                                <p className='d-flex align-items-center tw-my-1'>
                                    <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Ngày giao' })}</span>
                                    <TooltipUI content={formatMessage({ defaultMessage: 'Thời gian nhà bán hàng giao kiện hàng cho đơn vị vận chuyển' })}>
                                        <InfoIcon className="fs-14 mx-1 text-secondary-custom" />
                                    </TooltipUI>
                                </p>
                                <span>{shipped_at ? dayjs(shipped_at * 1000).format('DD/MM/YYYY HH:mm') : '--'}</span>
                            </>
                        )}

                        <div className='d-flex mt-2'>
                            {(1 & printStatus) == 1 && (
                                <TooltipUI content={formatMessage({ defaultMessage: 'Đã in vận đơn' })}>
                                    <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print1.svg")} />
                                </TooltipUI>
                            )}
                            {(2 & printStatus) == 2 && (
                                <TooltipUI content={formatMessage({ defaultMessage: 'Đã in phiếu xuất kho' })}>
                                    <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print2.svg")} />
                                </TooltipUI>
                            )}
                            {(4 & printStatus) == 4 && (
                                <TooltipUI content={formatMessage({ defaultMessage: 'Đã in phiếu bàn giao' })}>
                                    <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print3.svg")} />
                                </TooltipUI>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Vận chuyển' }),
            key: 'shipping',
            width: '14%',
            render: (_, record) => {
                const _order = record?.order;
                return (
                    <div className='d-flex flex-column'>
                        <div className="d-flex flex-column mb-2">
                            <p className='my-0'>{record?.shipping_carrier}</p>
                            <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã kiện hàng' })}:</p>
                            <p className='my-0'>{record?.system_package_number || '--'}</p>
                            <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã vận đơn' })}:</p>
                            <p className='my-0'>{record?.tracking_number || '--'}</p>
                            <p className='my-0'>{_order?.p_delivery_method == 1 ? `[${formatMessage({ defaultMessage: 'ĐVVC đến lấy' })}]` : ''}</p>
                            <p className='my-0'>{_order?.p_delivery_method == 2 ? `[${formatMessage({ defaultMessage: 'Mang ra bưu cục' })}]` : ''}</p>
                        </div>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Người nhận' }),
            key: 'recipient',
            width: '10%',
            render: (_, record) => {
                const _order = record?.order;
                return (
                    <div className='d-flex flex-column'>
                        <p>{_order?.customerRecipientAddress?.full_name || ''}</p>
                        <p>{_order?.customerRecipientAddress?.state || ''}</p>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            key: 'action',
            width: '10%',
            align: 'center',
            render: (_, record) => {
                const _store = sc_stores.find(st => st.id == record?.store_id);
                const { pack_status } = getPackStatusInfo(record);
                const onSetSmeNote = (edit = false, isView = false) => setDataSmeNote({
                    id: record?.order?.id,
                    smeNote: record?.order?.sme_note,
                    edit,
                    isView,
                });

                return (
                    <RowAction
                        _store={_store}
                        addTag={addTag}
                        coReloadOrder={coReloadOrder}
                        onApproveOrder={onApproveOrder}
                        onCancelOrder={onCancelOrder}
                        onConfirmDelivery={onConfirmDelivery}
                        onCreateLogisticOrder={onCreateLogisticOrder}
                        onHandleBuyerCancellationPackage={onHandleBuyerCancellationPackage}
                        onPrepareManualPackage={onPrepareManualPackage}
                        onReloadOrderShipmentParam={onReloadOrderShipmentParam}
                        onRetryShipPackage={onRetryShipPackage}
                        onSetPackageNotPackedProcessed={onSetPackageNotPackedProcessed}
                        onSetSmeNote={onSetSmeNote}
                        onShipManualOrder={onShipManualOrder}
                        onUpdateTrackingNumber={onUpdateTrackingNumber}
                        orderPack={record}
                        params={params}
                        pack_status={pack_status}
                        refetch={refetch}
                        setDataOrder={setDataOrder}
                        setHtml={setHtml}
                        setNamePrint={setNamePrint}
                        setOpenModal={setOpenModal}
                        setStoreDisconnect={setStoreDisconnect}
                    />
                );
            },
        },
    ], [
        formatMessage, smeVariants, loadingSmeVariant, expandedCards, toggleExpand,
        sc_stores, op_connector_channels, dataScWareHouse, dataSmeWarehouse, params,
        addTag, coReloadOrder, onApproveOrder, onCancelOrder, onConfirmDelivery,
        onCreateLogisticOrder, onHandleBuyerCancellationPackage, onPrepareManualPackage,
        onReloadOrderShipmentParam, onRetryShipPackage, onSetPackageNotPackedProcessed,
        onShipManualOrder, onUpdateTrackingNumber, refetch, setDataSmeNote, setStoreDisconnect,
    ]);

    const renderCardTitle = useCallback((record) => (
        <OrderCardHeader
            record={record}
            sc_stores={sc_stores}
            op_connector_channels={op_connector_channels}
            params={params}
            addTag={addTag}
            setDataSmeNote={setDataSmeNote}
        />
    ), [sc_stores, op_connector_channels, params, addTag, setDataSmeNote]);

    const renderCardFooter = useCallback((record) => {
        const showAll =
            !params?.type ||
            !['connector_channel_error', 'warehouse_error', 'logistic_provider_error'].includes(params?.type);

        const errors = [];

        if ((showAll || params?.type === 'connector_channel_error') && record?.connector_channel_error) {
            errors.push(record.connector_channel_error);
        }
        if ((showAll || params?.type === 'warehouse_error') && record?.warehouse_error_message) {
            errors.push(record.warehouse_error_message);
        }
        if ((showAll || params?.type === 'logistic_provider_error') && record?.logistic_provider_error) {
            errors.push(record.logistic_provider_error);
        }
        if ((showAll || params?.type === 'warning_not_packed') && record?.warning_wh_step === 1) {
            errors.push('Đơn hàng bị lệch trạng thái với kênh người bán. Vui lòng kiểm tra lại quy trình xử lý.');
        }

        if (errors.length === 0) return null;

        return (
            <div className='tw-flex tw-flex-col tw-mb-2'>
                {errors.map((err, idx) => (
                    <div key={idx} className='tw-mb-2 tw-px-4'>
                        <Alert
                            type="error"
                            message={`${formatMessage({ defaultMessage: 'Lỗi' })}: ${err}`}                        
                        />
                        {/* <div className='d-flex'>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="8" cy="8" r="7" fill="none" stroke="#FF4D4F" strokeWidth="1.5" />
                                <path d="M5 5L11 11M11 5L5 11" stroke="#FF4D4F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span style={{ color: '#000000', wordBreak: 'break-word' }} className='ml-4'>
                                {formatMessage({ defaultMessage: 'Lỗi' })}: {err}
                            </span>
                        </div> */}
                    </div>
                ))}
            </div>
        );
    }, [params, formatMessage]);

    const rowSelection = useMemo(() => {
        if (!showCheckbox) return undefined;

        return {
            selectedRowKeys,
            onChange: (keys) => {
                if (!setIds) return;
                const currentKeys = ids.map(item => item.id);
                const added = keys.filter(k => !currentKeys.includes(k));
                const removed = currentKeys.filter(k => !keys.includes(k));

                let newIds = ids.filter(item => !removed.includes(item.id));

                for (const key of added) {
                    const order = data.find(d => d.id === key);
                    if (order) {
                        newIds.push(order);
                    }
                }

                setIds(newIds);
            },
        };
    }, [showCheckbox, selectedRowKeys, ids, data, setIds]);

    return (
        <>
            <TableCard
                columns={columns}
                data={data}
                rowKey="id"
                tableLayout="fixed"
                cardTitle={renderCardTitle}
                cardFooter={renderCardFooter}
                rowSelection={rowSelection}
                loading={loading}
                error={error}
                stickyHeaderTop={stickyHeaderTop}
                style={{ minHeight: 300 }}
                errorContent={
                    <div className="w-100 text-center mt-8" style={{ position: 'absolute' }}>
                        <div className="d-flex flex-column justify-content-center align-items-center">
                            <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }} />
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
                    totalRecord,
                    count: data?.length,
                    basePath: '/orders/list',
                }}
            />

            {openModal && (
                <ModalPackPreparingGoods
                    dataOrder={dataOrder}
                    openModal={openModal}
                    onHide={() => { setDataOrder(null); setOpenModal(null); }}
                />
            )}

            <ModalReadyToDeliver
                packId={dataOrder?.id}
                openModal={openModal}
                onHide={() => { setDataOrder(null); setOpenModal(null); }}
                from_url={`/orders/list?${JSON.stringify({ ...params, _t: 1 })}`}
            />

            {(html && namePrint) && (
                <HtmlPrint
                    setNamePrint={setNamePrint}
                    html={html}
                    setHtml={setHtml}
                    namePrint={namePrint}
                />
            )}
        </>
    );
});

export default OrderTableCard;
