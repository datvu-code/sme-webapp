import { useLazyQuery, useQuery } from '@apollo/client'
import React, { Fragment, useMemo, useState } from 'react'
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { FormattedMessage, useIntl } from 'react-intl'
import PaginationModal from '../../../../../../components/PaginationModal'
import { CloseIcon, EditIcon, GiftIcon } from '../../../order-v2/Icon'
import { PackStatusName } from '../../../OrderStatusName'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { useOrderReturnedContext } from '../OrderReturnedContext'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import Select from "react-select";
import dayjs from 'dayjs'
import { formatNumberToCurrency } from '../../../../../../utils'
import InfoProduct from '../../../../../../components/InfoProduct'
import query_scGetPackagesOrderReturned from '../../../../../../graphql/query_scGetPackagesOrderReturned'
import { SOURCE } from '../../../source'
import { useFormikContext } from 'formik'
import { ChangeOrderAlert } from './ModalAlert'

// exp: #10045_1725397856
const SelectOrderUnit = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { dataStore, onConfirmSelectOrder, orderDetail, loadingDetail, getDataStoreAndChannel } = useOrderReturnedContext()
    const { values, setFieldValue, setValues } = useFormikContext()
    const [alert, showAlert] = useState(null);
    const [script_order_id] = useMemo(() => {
        return [scripts[ORDER_RETURNED_SCRIPT.order_id]]
    }, [scripts])
    const [openModalSelectOrder, setOpenModalSelectOrder] = useState(false)

    return (
        <div className="mb-3">
            <label className={`col-form-label`}>{script_order_id.label}</label>
            <div>
                {!orderDetail?.ref_id ?
                    (loadingDetail ? <span className="spinner spinner-primary"></span> :
                        <a className='text-primary cursor-pointer' onClick={() => {
                            getDataStoreAndChannel()
                            setOpenModalSelectOrder(true)
                        }}>{formatMessage({ defaultMessage: "Chọn đơn" })}</a>)
                    : <div className='d-flex align-items-center'>
                        <a className='text-primary cursor-pointer mr-2' onClick={() => {
                            window.open(`/orders/${orderDetail?.id}`, "_blank")
                        }}>{orderDetail?.ref_id}</a>
                        {!script_order_id.disable && <EditIcon onClick={() => {
                            getDataStoreAndChannel()
                            setOpenModalSelectOrder(true)
                        }} />}
                    </div>}
            </div>
            {!!openModalSelectOrder && <ModalSelectOrder
                show={openModalSelectOrder}
                onHide={(packageSelected) => {
                    setOpenModalSelectOrder(false);
                    if (!!packageSelected) {
                        if (!!orderDetail) {
                            showAlert({
                                label: "đơn hàng phát sinh",
                                callbackCanceled: () => { },
                                callbackConfirmed: () => {
                                    onConfirmSelectOrder(packageSelected?.order?.id, setValues, values, setFieldValue)
                                }
                            })
                        }
                        else {
                            onConfirmSelectOrder(packageSelected?.order?.id, setValues, values, setFieldValue)
                        }
                    }
                }} dataStore={dataStore} />}
            {!!alert && <ChangeOrderAlert
                isAlert={alert}
                showAlert={showAlert}
                label={alert?.label || ""}
                callbackConfirmed={() => {
                    if (!!alert.callbackConfirmed) {
                        alert.callbackConfirmed();
                    }
                }}
                callbackCanceled={() => {
                    !!alert?.callbackCanceled && alert.callbackCanceled()
                }}
            />}
        </div>
    )
}

const TYPE_REF_ORDER_ID = "ref_order_id";
const TYPE_TRACKING_NUMBER = "tracking_number";
const optionsSearch = [
    {
        value: TYPE_REF_ORDER_ID,
        label: <FormattedMessage defaultMessage="Mã đơn hàng" />
    },
    {
        value: TYPE_TRACKING_NUMBER,
        label: <FormattedMessage defaultMessage="Mã vận đơn" />
    }
];

const LIMIT = 10
const table_grid_style = {
    display: "grid",
    gridTemplateColumns: "40fr 20fr 20fr 20fr"
}

const ModalSelectOrder = ({ show, onHide, dataStore }) => {
    const { formatMessage } = useIntl()
    const [orderSelect, setOrderSelect] = useState(null)
    const [dataPackages, setDataPackages] = useState([]);

    const [search, setSearch] = useState({
        searchText: null,
        searchType: TYPE_REF_ORDER_ID,
        page: 1,
        limit: LIMIT,
    });

    const resetData = (orderSelected) => {
        setSearch({
            searchText: null,
            searchType: TYPE_REF_ORDER_ID,
            page: 1,
            limit: LIMIT,
        })
        onHide(orderSelected);
    };

    const [getListPackages, { loading: loadingGetOrders, error }] = useLazyQuery(query_scGetPackagesOrderReturned);

    const totalRecord = dataPackages?.scPackageAggregate?.count || 0;
    const totalPage = Math.ceil(totalRecord / search.limit);

    const onSearch = (_search) => {
        setSearch(_search);

        if (!_search.searchText) {
            if (!!dataPackages?.scGetPackages?.length) {
                setDataPackages({});
            }
            return;
        }
        if (search.limit != _search.limit ||
            search.page != _search.page ||
            search.searchText != _search.searchText ||
            search.searchType != _search.searchType) {
            getListPackages({
                variables: {
                    per_page: _search.limit,
                    page: _search.page,
                    search: {
                        q: _search.searchText,
                        search_type: _search.searchType,
                        is_connected: 1,
                        list_status: ["completed", 'shipped']
                    },
                    context: 'order',
                    order_by: 'order_at',
                    order_by_type: 'desc'
                },
                fetchPolicy: 'cache-and-network',
            }).then(({ data }) => {
                setDataPackages(data || []);
                setOrderSelect(data?.scGetPackages?.length > 0 ? data?.scGetPackages[0] : null);
            });
        }
    }
    return (
        <Modal
            show={!!show}
            onHide={() => { resetData() }}
            centered
            size="xl"
            aria-labelledby="modal-select-order"
        >
            <Modal.Header>
                <Modal.Title className="d-flex justify-content-between w-100 align-items-center">
                    {formatMessage({ defaultMessage: 'Chọn đơn hàng phát sinh' })}
                    <div className='d-flex'
                        onClick={() => { resetData() }}>
                        <CloseIcon />
                    </div>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="" style={{ position: "relative" }}>
                <div className='row mb-4'>
                    <div className="col-3 pr-0" style={{ zIndex: 76 }}>
                        <Select
                            options={optionsSearch}
                            className="w-100 custom-select-order"
                            style={{ borderRadius: 0 }}
                            value={optionsSearch.find((_op) => _op.value == search.searchType)}
                            onChange={(value) => {
                                const _search = { ...search, searchType: value?.value, page: 1 }
                                onSearch(_search);
                            }}
                        />
                    </div>
                    <div className="col-9 input-icon pl-0" style={{ height: "fit-content" }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder={formatMessage({ defaultMessage: "Tìm kiếm đơn hàng" })}
                            style={{ height: 37, borderRadius: 0, paddingLeft: "50px" }}
                            onBlur={(e) => {
                                const _search = { ...search, searchText: e.target.value, page: 1 }
                                onSearch(_search);
                            }}
                            onKeyDown={(e) => {
                                if (e.keyCode == 13) {
                                    const _search = { ...search, searchText: e.target.value, page: 1 }
                                    onSearch(_search);
                                }
                            }}
                        />
                        <span>
                            <i className="flaticon2-search-1 icon-md ml-6"></i>
                        </span>
                    </div>
                </div>
                <div className='' style={{ ...table_grid_style, border: "1px solid #ececec" }}>
                    <div className='p-3' style={{ fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: 'Thông tin sản phẩm' })}
                    </div>
                    <div className='p-3' style={{ fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: 'Tổng tiền' })}
                    </div>
                    <div className='p-3' style={{ fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: 'Mã vận đơn' })}
                    </div>
                    <div className='p-3' style={{ fontWeight: 600 }}  >
                        {formatMessage({ defaultMessage: 'Người nhận' })}
                    </div>
                </div>
                <div style={{ border: "1px solid #ececec", maxHeight: 400, overflow: "scroll" }}>
                    {loadingGetOrders && <div className='text-center w-100 py-4' >
                        <span className="spinner spinner-primary"></span>
                    </div>}
                    {!loadingGetOrders && !dataPackages?.scGetPackages?.length && <div className='text-center w-100 py-4'>{formatMessage({ defaultMessage: 'Chưa có đơn hàng' })}</div>}
                    {!error && !loadingGetOrders && dataPackages?.scGetPackages?.map((orderPack, index) =>
                        <OrderRow
                            orderPack={orderPack}
                            selected={orderSelect}
                            setSelected={setOrderSelect}
                            stores={dataStore?.stores}
                            key={index}
                        />
                    )}
                </div>
                <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                    {!!dataPackages?.scGetPackages?.length && <PaginationModal
                        page={search.page}
                        totalPage={totalPage}
                        loading={loadingGetOrders}
                        limit={search.limit}
                        totalRecord={totalRecord}
                        lite
                        count={dataPackages?.scGetPackages?.length || 0}
                        onPanigate={(page) => onSearch({ ...search, page: page })}
                        isShowEmpty={false}
                    />}
                </div>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={() => { resetData() }}
                        className="btn btn-secondary mr-4"
                        style={{ width: 100 }}
                    >
                        {formatMessage({ defaultMessage: 'Huỷ' })}
                    </button>
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!orderSelect}
                        onClick={() => { resetData(orderSelect) }}
                        style={{ width: 100 }}
                    >
                        {formatMessage({ defaultMessage: 'Xác nhận' })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    );
}

const OrderRow = ({ orderPack, selected, setSelected, stores }) => {
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl();
    const [isExpand, setIsExpand] = useState(false);

    const [_store] = useMemo(() => {
        return [
            stores?.find(_st => _st.value == orderPack?.store_id),
        ]
    }, [stores, orderPack])

    const { status, pack_status, _order, _orderItems, canExpand } = useMemo(() => {
        const _order = orderPack?.order;
        const _orderItems = orderPack?.orderItems
        let canExpand = _orderItems?.length > 3;
        let { status, pack_status } = PackStatusName(
            orderPack?.pack_status,
            _order?.status,
            orderPack?.pack_status == 'pending' && !!_order?.shipment_param_need_load
        )
        return { status, pack_status, _order, _orderItems, canExpand };
    }, [orderPack])

    const renderStatusColor = useMemo(() => {
        let color = get_color(pack_status)
        return (
            <span className='fs-12' style={{
                color: '#fff',
                backgroundColor: color,
                fontWeight: 'bold',
                padding: '4px 8px',
                borderRadius: '4px'
            }}>{formatMessage(status)}</span>
        )
    }, [pack_status, status]);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => {
            setIsCopied(false);
        }, 1500)
    };

    const checkSource = _order?.source != SOURCE.MANUAL && _order?.source != SOURCE.SOCIAL && _order?.source != SOURCE.POS
    return <Fragment>
        <div>
            <div className='d-flex align-items-center justify-content-between' style={{ background: '#D9D9D9', padding: '8px' }}>
                <div className='d-flex align-items-center'>
                    <label className="radio mr-4">
                        <input
                            type="radio"
                            checked={selected?.id == orderPack?.id}
                            onChange={async (e) => {
                                setSelected(orderPack)
                            }}
                        />
                        <span></span>
                    </label>
                    <span className='mx-4 d-flex align-items-center'>
                        {!!_store?.logo &&
                            <img
                                src={_store?.logo}
                                className='mr-1'
                                style={{ width: 20, height: 20, objectFit: 'contain' }}
                            />}
                        <span>{_store?.label}</span>
                    </span>
                    <span
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                            window.open(`/orders/${_order?.id}`, "_blank")
                        }}
                    >
                        {`${formatMessage({ defaultMessage: 'Mã đơn hàng' })}: ${_order?.ref_id}`}
                    </span>
                    <OverlayTrigger overlay={
                        <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                            <span> {isCopied ? `Copied!` : `Copy to clipboard`}</span>
                        </Tooltip>
                    }>
                        <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(_order?.ref_id)}
                            className='ml-2'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>
                    </OverlayTrigger>
                </div>

                <div className='d-flex align-items-center'>
                    <span className='mr-4 fs-14'>
                        {formatMessage({ defaultMessage: 'Đặt lúc' })}: {dayjs(_order?.order_at * 1000).format('DD/MM/YYYY HH:mm ')}
                    </span>
                    {renderStatusColor}
                </div>
            </div>
        </div>
        <div style={{ ...table_grid_style, borderTop: "1px solid #ececec" }}>
            <div className='d-flex row w-100 m-0' style={{ borderRight: '0.5px solid #cbced4' }}>
                {_orderItems?.slice(0, (canExpand && !isExpand) ? 3 : _orderItems?.length)?.map((item, index) => {
                    const length = (canExpand && !isExpand) ? 3 : _orderItems?.length
                    const isBorder = index + 1 !== length;
                    return <div
                        key={index}
                        className='d-flex row w-100 m-0 p-2'
                        style={!!isBorder ? { borderBottom: '0.5px solid #cbced4' } : {}}>
                        <div className="col-11">
                            <div className='d-flex'>
                                {!!item?.is_gift &&
                                    <span className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center py-1'
                                        style={{ marginRight: '6px', borderRadius: '44px', backgroundColor: "#FF562933" }}>
                                        <GiftIcon />
                                    </span>}
                                {!!item?.is_combo && (
                                    <span
                                        className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center'
                                        style={{ width: 'fit-content', border: "1px solid", borderRadius: "32px" }}
                                    >
                                        Combo
                                    </span>
                                )}
                            </div>
                            <InfoProduct
                                short={true}
                                name={checkSource ? item?.product_name : item?.sme_product_name}
                                sku={item?.variant_sku}
                                // url={openFloorProducts}
                                productOrder={true}
                            />
                            <div>{checkSource ? item?.variant_name : item?.sme_variant_name || '--'}</div>
                        </div>
                        <div className='col-1 px-0'><span style={{ fontSize: 12 }} className="mr-1">x</span>{item?.quantity_purchased || 0}</div>
                    </div>
                })}
                {canExpand && (
                    <div className='pt-0 pl-6 w-100' style={{ borderTop: '0.5px solid #cbced4' }}>
                        <a
                            className='d-flex align-items-center'
                            onClick={e => {
                                e.preventDefault();
                                setIsExpand(prev => !prev);
                            }}
                        >
                            <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                            <span
                                className='font-weight-normal mx-4'
                                style={{ color: 'rgba(0,0,0,0.85)' }}
                            >
                                {!isExpand ? `${formatMessage({ defaultMessage: 'Xem thêm' })}` : `${formatMessage({ defaultMessage: 'Thu gọn' })}`}
                            </span>
                            <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                        </a>
                    </div>
                )}
            </div>
            <div className='p-3' style={{ borderRight: '0.5px solid #cbced4' }}>
                <div className="pb-2">{formatNumberToCurrency(_order?.paid_price)} đ</div>
                <div>{_order?.payment_method || ''}</div>
            </div>
            <div className='p-3' style={{ borderRight: '0.5px solid #cbced4' }}>
                <p className='text-secondary-custom my-0'>{formatMessage({ defaultMessage: 'Mã vận đơn' })}:</p>
                <p className='my-0'>{orderPack?.tracking_number ? orderPack?.tracking_number : '--'}</p>
            </div>
            <div className='p-3'>
                <p>{_order?.customerRecipientAddress?.full_name || ''}</p>
                <p>{_order?.customerRecipientAddress?.state || ''}</p>
            </div>
        </div>
    </Fragment>
}

const get_color = (pack_status) => {
    let color = '';
    switch (pack_status) {
        case 'pending':
            color = '#FFA500'
            break;
        case 'waiting_for_packing':
            color = '#FF4500'
            break;
        case 'packing':
            color = '#5e7e1b'
            break;
        case 'packed':
            color = '#35955b'
            break;
        case 'wait_shipping_carrier':
            color = '#171c72'
            break;
        case 'shipped':
            color = '#3699ff'
            break;
        case 'shipping':
            color = '#913f92'
            break;
        case 'completed':
            color = '#03a84e'
            break;
        case 'in_cancel':
            color = '#0a4968'
            break;
        case 'cancelled':
            color = '#808080'
            break;
        default:
            color = '#000'
            break;
    }
    return color;
}
export default SelectOrderUnit