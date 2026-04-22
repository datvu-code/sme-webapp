import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import React, { Fragment, memo, useMemo, useState } from 'react';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper';
import { PackStatusName } from '../OrderStatusName';
import OrderProductRow from '../order-list/OrderProductRow';
import OrderSmeProductRow from '../order-list/OrderSmeProductRow';
import { SOURCE } from '../source';
import { CHANNEL_SHOPEE, CHANNEL_TIKTOK } from '../../../../constants';
import { InfoCircleLineIcon, MessageSquareIcon } from './icons';
import { Alert, Tooltip as CommonTooltip } from '../../../../ui/common';

dayjs.extend(duration);

const ERROR_BANNER_STYLE = {
    padding: '7px',
    color: '#F80D0D',
    background: 'rgba(254, 86, 41, 0.31)',
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    wordBreak: 'break-word',
};

const getPackStatusColor = (pack_status) => {
    switch (pack_status) {
        case 'pending':
            return '#FFA500';
        case 'waiting_for_packing':
            return '#FF4500';
        case 'packing':
            return '#5e7e1b';
        case 'packed':
            return '#35955b';
        case 'shipped':
            return '#3699ff';
        case 'wait_shipping_carrier':
            return '#171c72';
        case 'shipping':
            return '#913f92';
        case 'completed':
            return '#03a84e';
        case 'cancelled':
            return '#808080';
        default:
            return '#000';
    }
};

export const OrderCardHeader = memo(({
    orderPack,
    params,
    channels = [],
    stores = [],
    onSetSmeNote,
}) => {
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl();

    const _store = stores.find(_st => _st.id == orderPack.store_id);
    const _channel = channels.find(_st => _st.code == orderPack.connector_channel_code);

    const { status, pack_status } = useMemo(() => {
        return PackStatusName(
            orderPack?.pack_status,
            orderPack?.order?.status,
            orderPack?.pack_status == 'pending' && !!orderPack?.order?.shipment_param_need_load
        );
    }, [orderPack]);

    const statusBadge = useMemo(() => (
        <span className='fs-12' style={{
            color: '#fff',
            backgroundColor: getPackStatusColor(pack_status),
            fontWeight: 'bold',
            padding: '4px 8px',
            borderRadius: '4px'
        }}>{formatMessage(status)}</span>
    ), [pack_status, status, formatMessage]);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 1500);
    };

    return (
        <div className="tw-flex tw-gap-1 tw-items-center tw-justify-between tw-px-4 tw-p-4">
            <div className="tw-flex tw-items-center tw-gap-3 tw-flex-wrap">
                <span className="tw-flex tw-items-center tw-gap-2">
                    <img
                        src={_channel?.logo_asset_url}
                        style={{ width: 18, height: 18, objectFit: 'contain' }}
                        alt=""
                    />
                    <span className="tw-text-sm tw-font-medium">{_store?.name}</span>
                </span>

                <span className="tw-border-l tw-border-gray-300 tw-h-4"></span>

                <button
                    type="button"
                    className="tw-text-sm tw-font-medium tw-bg-transparent tw-border-none tw-p-0"
                    onClick={() => window.open(`/orders/${orderPack?.order?.id}`, "_blank")}
                >
                    {formatMessage({ defaultMessage: 'Mã đơn hàng' })}:
                    <span className="tw-ml-1 tw-text-xs tw-text-primary">{orderPack?.order?.ref_id}</span>
                </button>

                {!!orderPack?.pack_no && (
                    <span className="tw-ml-1 tw-text-xs ">
                        {`(${formatMessage({ defaultMessage: 'Kiện' })} ${orderPack?.pack_no})`}
                    </span>
                )}

                <CommonTooltip
                    content={<span>{isCopied ? 'Copied!' : 'Copy to clipboard'}</span>}
                >
                    <button
                        type="button"
                        className="tw-ml-2 tw-text-xs tw-text-info tw-bg-transparent tw-border-none"
                        onClick={() => onCopyToClipBoard(orderPack?.order?.ref_id)}
                    >
                        <i className="far fa-copy" />
                    </button>
                </CommonTooltip>

                {orderPack?.order?.source == SOURCE.MANUAL && (
                    <div className="tw-ml-3">
                        <CommonTooltip
                            content={<span>{formatMessage({ defaultMessage: 'Đơn thủ công' })}</span>}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="currentColor"
                                className="text-primary bi bi-hand-index"
                                viewBox="0 0 16 16"
                            >
                                <path d="M6.75 1a.75.75 0 0 1 .75.75V8a.5.5 0 0 0 1 0V5.467l.086-.004c.317-.012.637-.008.816.027.134.027.294.096.448.182.077.042.15.147.15.314V8a.5.5 0 1 0 1 0V6.435l.106-.01c.316-.024.584-.01.708.04.118.046.3.207.486.43.081.096.15.19.2.259V8.5a.5.5 0 0 0 1 0v-1h.342a1 1 0 0 1 .995 1.1l-.271 2.715a2.5 2.5 0 0 1-.317.991l-1.395 2.442a.5.5 0 0 1-.434.252H6.035a.5.5 0 0 1-.416-.223l-1.433-2.15a1.5 1.5 0 0 1-.243-.666l-.345-3.105a.5.5 0 0 1 .399-.546L5 8.11V9a.5.5 0 0 0 1 0V1.75A.75.75 0 0 1 6.75 1M8.5 4.466V1.75a1.75 1.75 0 1 0-3.5 0v5.34l-1.2.24a1.5 1.5 0 0 0-1.196 1.636l.345 3.106a2.5 2.5 0 0 0 .405 1.11l1.433 2.15A1.5 1.5 0 0 0 6.035 16h6.385a1.5 1.5 0 0 0 1.302-.756l1.395-2.441a3.5 3.5 0 0 0 .444-1.389l.271-2.715a2 2 0 0 0-1.99-2.199h-.581a5 5 0 0 0-.195-.248c-.191-.229-.51-.568-.88-.716-.364-.146-.846-.132-1.158-.108l-.132.012a1.26 1.26 0 0 0-.56-.642 2.6 2.6 0 0 0-.738-.288c-.31-.062-.739-.058-1.05-.046zm2.094 2.025" />
                            </svg>
                        </CommonTooltip>
                    </div>
                )}
            </div>

            <div className="tw-flex tw-items-center tw-gap-3">
                {!!orderPack?.order?.sme_note && (
                    <button
                        type="button"
                        className="tw-bg-transparent tw-border-none tw-p-0 tw-cursor-pointer"
                        onClick={() =>
                            onSetSmeNote(
                                true,
                                !['READY_TO_SHIP', 'PENDING'].includes(orderPack?.order?.status)
                            )
                        }
                    >
                        <MessageSquareIcon />
                    </button>
                )}
                <span className="">
                    {formatMessage({ defaultMessage: 'Đặt lúc' })}:{" "}
                    {dayjs(orderPack?.order?.order_at * 1000).format('DD/MM/YYYY HH:mm ')}
                </span>
                <span className="tw-border-l tw-border-gray-300 tw-h-4"></span>
                <div className="tw-ml-auto">{statusBadge}</div>
            </div>
        </div>
    );
});

export const OrderProductCell = memo(({
    orderPack,
    smeVariants,
    loadingSmeVariant,
}) => {
    const [isExpand, setIsExpand] = useState(false);
    const { formatMessage } = useIntl();
    const canExpand = orderPack?.orderItems?.length > 3;

    const items = orderPack?.orderItems?.slice(0, (canExpand && !isExpand) ? 3 : orderPack?.orderItems?.length);

    return (
        <div>
            {items?.map((item, index) => {
                const length = (canExpand && !isExpand) ? 3 : orderPack?.orderItems?.length;
                const isBorder = index + 1 !== length;
                const smeVariant = smeVariants?.find(variant => variant?.id == item?.sme_variant_id);

                return (
                    <Fragment key={`order-product-${index}`}>
                        {(orderPack?.order?.source == SOURCE.MANUAL || orderPack?.order?.source == SOURCE.SOCIAL || orderPack?.order?.source == SOURCE.POS) ? (
                            <OrderSmeProductRow
                                errOrder={item.warehouse_error_message ? item.warehouse_error_message : null}
                                isBorder={isBorder}
                                isGift={item?.is_gift}
                                loadingSmeVariant={loadingSmeVariant}
                                quantity_purchased={item.quantity_purchased}
                                smeVariant={smeVariant}
                            />
                        ) : (
                            <OrderProductRow
                                errOrder={item.warehouse_error_message ? item.warehouse_error_message : null}
                                refProductId={item.ref_product_id}
                                ref_variant_id={item.ref_variant_id}
                                connector_channel_code={item.connector_channel_code}
                                product_name={item.product_name}
                                variant_name={item.variant_name}
                                variant_image={item.variant_image}
                                variant_sku={item.variant_sku}
                                quantity_purchased={item.quantity_purchased}
                                ref_store_id={orderPack?.order.ref_store_id}
                                isBorder={isBorder}
                                smeVariant={smeVariant}
                                sme_variant_id={item.sme_variant_id}
                                sc_variant_id={item.sc_variant_id}
                                isGift={item?.is_gift}
                            />
                        )}
                    </Fragment>
                );
            })}
            {canExpand && (
                <button
                    type="button"
                    className='d-flex align-items-center tw-w-full tw-bg-transparent tw-border-0 tw-p-0'
                    onClick={() => setIsExpand(prev => !prev)}
                >
                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                    <span className='font-weight-normal mx-4' style={{ color: 'rgba(0,0,0,0.85)' }}>
                        {!isExpand ? `${formatMessage({ defaultMessage: 'Xem thêm' })}` : `${formatMessage({ defaultMessage: 'Thu gọn' })}`}
                    </span>
                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                </button>
            )}
        </div>
    );
});

export const OrderWarehouseCell = memo(({
    orderPack,
    stores = [],
    dataSmeWarehouse,
    dataScWareHouse,
}) => {
    const { formatMessage } = useIntl();
    const _store = stores.find(_st => _st.id == orderPack.store_id);

    const scWarehouse = dataScWareHouse?.scGetWarehouses?.filter(wh => wh?.warehouse_type == 1)?.find(wh => wh?.id == orderPack?.sc_warehouse_id);
    const smeWarehouse = dataSmeWarehouse?.smeWarehouse?.data?.find(wh => wh?.id == orderPack?.sme_warehouse_id);

    return (
        <div className='d-flex flex-column'>
            <span className='mb-2'>{smeWarehouse?.name || '--'}</span>
            {_store?.enable_multi_warehouse ? (
                <>
                    <span className='text-secondary-custom'>
                        {formatMessage({ defaultMessage: 'Kho kênh bán:' })}
                    </span>
                    <span>{scWarehouse?.warehouse_name || '--'}</span>
                </>
            ) : null}
        </div>
    );
});

export const OrderHandleCell = memo(({ orderPack }) => {
    const { formatMessage } = useIntl();
    const { pack_status } = useMemo(() => {
        return PackStatusName(
            orderPack?.pack_status,
            orderPack?.order?.status,
            orderPack?.pack_status == 'pending' && !!orderPack?.order?.shipment_param_need_load
        );
    }, [orderPack]);
    const tts_expired = orderPack?.order?.tts_expired;
    const shipped_at = orderPack?.order?.shipped_at;
    const rts_sla_time = orderPack?.order?.rts_sla_time;
    const channel = orderPack?.connector_channel_code;

    return (
        <div>
            {['waiting_for_packing', 'pending', 'packing', 'packed', 'cancelled'].includes(pack_status) && (
                <>
                    {tts_expired ? tts_expired - dayjs().unix() > 0 ? (
                        !!orderPack?.order?.expiring_soon ? (
                            <div style={{ color: 'F80D0D' }}>
                                <span style={{ color: '#f5222d', fontWeight: 'bold' }}>{formatMessage({ defaultMessage: 'Rủi ro giao hàng trễ' })}</span>
                                <TooltipWrapper note={<div><span className='text-primary'>{formatMessage({ defaultMessage: 'Còn lại' })}: </span>{Math.floor((tts_expired - dayjs().unix()) / 3600)} {formatMessage({ defaultMessage: 'giờ' })} {Math.floor(((tts_expired - dayjs().unix()) % 3600) / 60)} {formatMessage({ defaultMessage: 'phút' })}</div>}>
                                    <img style={{ cursor: 'pointer', marginLeft: '4px' }} src={toAbsoluteUrl("/media/warningsvg.svg")} alt="" />
                                </TooltipWrapper>
                            </div>
                        ) : (
                            <div>{formatMessage({ defaultMessage: 'Còn lại' })}: <span className='text-primary'>{Math.floor((tts_expired - dayjs().unix()) / 3600)} giờ {Math.floor(((tts_expired - dayjs().unix()) % 3600) / 60)} phút</span></div>
                        )
                    ) : (
                        <div>{formatMessage({ defaultMessage: 'Còn lại' })}: <span className='text-primary'>{formatMessage({ defaultMessage: 'Quá hạn' })}</span></div>
                    ) : '--'}
                </>
            )}
            <p className='d-flex align-items-center my-0'>
                <span className='text-secondary-custom'> {formatMessage({ defaultMessage: 'Giao trước' })}</span>
                <CommonTooltip content={formatMessage({ defaultMessage: 'Thời gian muộn nhất để giao kiện hàng cho đơn vị vận chuyển' })}>
                    <InfoCircleLineIcon style={{ marginLeft: '4px', cursor: 'pointer' }} />
                </CommonTooltip> </p>
            <span> {tts_expired ? dayjs(tts_expired * 1000).format('DD/MM/YYYY HH:mm') : '--'} </span>

            {orderPack?.order?.source != SOURCE.MANUAL && (
                <>
                    <p className='d-flex align-items-center my-0'>
                        <span className='text-secondary-custom'> {formatMessage({ defaultMessage: 'CBH trước' })}</span>
                        <CommonTooltip
                            content={
                                <div>
                                    {channel == CHANNEL_SHOPEE && <div>{formatMessage({ defaultMessage: `Đơn hàng sẽ bị tính trễ nếu bạn không Chuẩn bị hàng trước hạn này` })}</div>}
                                    {channel == CHANNEL_TIKTOK && <div>{formatMessage({ defaultMessage: `Đơn hàng sẽ tự động bị huỷ nếu bạn không Chuẩn bị hàng trước hạn này` })}</div>}
                                </div>
                            }
                        >
                            <InfoCircleLineIcon style={{ marginLeft: '4px' }} />
                        </CommonTooltip>
                    </p>
                    <span> {rts_sla_time ? dayjs(rts_sla_time * 1000).format('DD/MM/YYYY HH:mm') : '--'} </span>
                </>
            )}

            {['shipped', 'completed'].includes(pack_status) && (
                <>
                    <p className='d-flex align-items-center my-0'>
                        <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Ngày giao' })}</span>
                        <CommonTooltip content={formatMessage({ defaultMessage: 'Thời gian nhà bán hàng giao kiện hàng cho đơn vị vận chuyển' })}>
                            <InfoCircleLineIcon style={{ marginLeft: '4px' }} />
                        </CommonTooltip>
                    </p>
                    <span> {shipped_at ? dayjs(shipped_at * 1000).format('DD/MM/YYYY HH:mm') : '--'} </span>
                </>
            )}
            <div className='d-flex mt-2'>
                {(1 & orderPack?.print_status) == 1 && (
                    <CommonTooltip content={formatMessage({ defaultMessage: 'Đã in vận đơn' })}>
                        <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print1.svg")} />
                    </CommonTooltip>
                )}
                {(2 & orderPack?.print_status) == 2 && (
                    <CommonTooltip content={formatMessage({ defaultMessage: 'Đã in phiếu xuất kho' })}>
                        <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print2.svg")} />
                    </CommonTooltip>
                )}
                {(4 & orderPack?.print_status) == 4 && (
                    <CommonTooltip content={formatMessage({ defaultMessage: 'Đã in phiếu bàn giao' })}>
                        <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print3.svg")} />
                    </CommonTooltip>
                )}
                {(16 & orderPack?.print_status) == 16 && (
                    <CommonTooltip content={formatMessage({ defaultMessage: 'Đã in phiếu nhặt hàng' })}>
                        <SVG className="mr-2" src={toAbsoluteUrl("/media/svg/print4.svg")} />
                    </CommonTooltip>
                )}
            </div>
        </div>
    );
});

export const OrderShippingCell = memo(({ orderPack }) => {
    const { formatMessage } = useIntl();
    return (
        <div className='d-flex flex-column'>
            <div className="d-flex flex-column mb-2">
                <p className='my-0'>{orderPack?.shipping_carrier}</p>
                <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã kiện hàng' })}:</p>
                <p className='my-0'>{orderPack?.system_package_number ? orderPack?.system_package_number : '--'}</p>
                <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã vận đơn' })}:</p>
                <p className='my-0'>{orderPack?.tracking_number ? orderPack?.tracking_number : '--'}</p>
                <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã phiếu xuất kho' })}:</p>
                <p className='my-0'>{orderPack?.warehouse_bill_code ? orderPack?.warehouse_bill_code : '--'}</p>
                <p className='my-0'>{orderPack?.order?.p_delivery_method == 1 ? `[${formatMessage({ defaultMessage: 'ĐVVC đến lấy' })}]` : ''}</p>
                <p className='my-0'>{orderPack?.order?.p_delivery_method == 2 ? `[${formatMessage({ defaultMessage: 'Mang ra bưu cục' })}]` : ''}</p>
            </div>
        </div>
    );
});

export const OrderCardFooter = memo(({ orderPack, params }) => {
    const { formatMessage } = useIntl();
    const showConnectorError = !!orderPack?.connector_channel_error && params?.status == 'connector_channel_error';
    const showWarehouseError = !!orderPack?.warehouse_error_message && params?.status == 'warehouse_error';
    if (!showConnectorError && !showWarehouseError) return null;

    return (
        <>
            {showConnectorError && (
                <div className="tw-p-4">
                    <Alert
                        type="error"
                        message={`${formatMessage({ defaultMessage: 'Lỗi' })}: ${orderPack?.connector_channel_error}`}
                    />
                </div>
            )}
            {showWarehouseError && (
                <div className='tw-p-4'>
                    <Alert
                        type="error"
                        message={`${formatMessage({ defaultMessage: 'Lỗi' })}: ${orderPack?.warehouse_error_message}`}
                    />
                </div>
            )}
        </>
    );
});

export default memo(() => null);