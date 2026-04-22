import Table from 'rc-table';
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useCallback, useMemo, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import InfoProduct from "../../../../../components/InfoProduct";
import { useProductsUIContext } from "../../ProductsUIContext";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import PaginationModal from '../../../../../components/PaginationModal';
import { formatNumberToCurrency } from '../../../../../utils';

const ModalListSelectedProductStoreList = ({
    show,
    onHide,
    dataStore
}) => {
    const { formatMessage } = useIntl();
    const { ids, setIds } = useProductsUIContext();

    const [isCopied, setIsCopied] = useState(false);
    const [productSelect, setProductSelect] = useState([]);
    const [sorting, setSorting] = useState(0) // -1: asc, 0: normal, 1: desc
    const [search, setSearch] = useState({
        searchText: '',
        page: 1,
        limit: 25,
    });

    const tmp = [...ids].filter(item => {
        let check = false;
        if (search.searchText) {
            "".toLowerCase
            if (item?.sku?.toLowerCase()?.includes(search.searchText.toLowerCase())
                || item?.name?.toLowerCase()?.includes(search.searchText.toLowerCase())) {
                check = true
            }
        }
        else check = true;
        return check
    })
    const data = tmp.slice(search.limit * (search.page - 1), search.limit * search.page);
    let totalRecord = tmp?.length;
    let totalPage = Math.ceil(totalRecord / search.limit);

    const isSelectedAll = useMemo(() => {
        if (tmp.length == 0) return false;
        return tmp.every(_ => productSelect.some(__ => _?.id == __?.id))
    }, [tmp, productSelect]);

    const handleSelectAll = useCallback(
        (e) => {
            if (isSelectedAll) {
                setProductSelect([])
            }
            else {
                setProductSelect([...tmp])
            }
        }, [tmp, isSelectedAll]
    );

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => { setIsCopied(false) }, 1000)
    };

    const columns = [
        {
            title: <div className='d-flex align-items-center'>
                <Checkbox
                    size="checkbox-md"
                    inputProps={{
                        'aria-label': 'checkbox',
                    }}
                    disabled={data.length == 0}
                    isSelected={isSelectedAll}
                    onChange={handleSelectAll}
                />
                <span className='ml-1'>{formatMessage({ defaultMessage: 'ID' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '15%',
            render: (_item, record) => {
                const isSelected = productSelect.some(_ => _.id == record?.id);
                return <div className='d-flex align-items-center'>
                    <Checkbox
                        size="checkbox-md"
                        inputProps={{
                            'aria-label': 'checkbox',
                        }}
                        isSelected={isSelected}
                        onChange={(e) => {
                            if (isSelected) {
                                setProductSelect(productSelect.filter(_ => _?.id != record?.id))
                            }
                            else {
                                setProductSelect([...productSelect, record])
                            }
                        }}
                    />
                    <div className='ml-1 d-flex align-items-center'>
                        <OverlayTrigger overlay={<Tooltip title='#1234443241434' style={{ color: 'red' }}>
                            <span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
                            <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(record?.ref_id)}>
                                {`${record?.ref_id}`}
                                <span className='ml-1'><i style={{ fontSize: 12 }} className="far fa-copy text-info"></i></span>
                            </span>
                        </OverlayTrigger>
                    </div>
                </div>
            }
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'id',
            key: 'id',
            align: 'left',
            width: '30%',
            render: (_item, record) => {
                return <InfoProduct
                    name={record?.name}
                    isSingle
                    productOrder={true}
                />
            }
        },
        {
            title: 'SKU',
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: '30%',
            render: (_item, record) => {
                return <InfoProduct
                    sku={record?.sku || '--'}
                    isSingle
                />
            }
        },
        // {
        //     title: formatMessage({ defaultMessage: 'Gian hàng' }),
        //     dataIndex: 'id',
        //     key: 'id',
        //     align: 'center',
        //     width: '15%',
        //     render: (_item, record) => {
        //         const store = dataStore?.sc_stores?.find(_ => _?.id == record?.store_id);
        //         const channel = dataStore?.op_connector_channels?.find(_ => _?.code == store?.connector_channel_code)

        //         return <div className='d-flex justify-content-center align-items-center'>
        //             <img
        //                 style={{ width: 15, height: 15 }}
        //                 src={channel?.logo_asset_url}
        //                 className="mr-2"
        //             />
        //             <span>{store?.name}</span>
        //         </div>
        //     }
        // },
        {
            title: <div className='d-flex justify-content-center align-items-center ' style={{ cursor: "pointer" }}
                onClick={() => {
                    if (sorting == 0) setSorting(1);
                    else if (sorting == 1) setSorting(-1);
                    else setSorting(0)
                }}>
                {formatMessage({ defaultMessage: 'Tồn kho' })}
                <div className="d-flex align-items-center flex-column ml-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill={sorting == 1 || sorting == 0 ? "#888" : "transparent"} class="bi bi-triangle-fill" viewBox="0 0 16 16">
                        <path fill-rule="evenodd" d="M7.022 1.566a1.13 1.13 0 0 1 1.96 0l6.857 11.667c.457.778-.092 1.767-.98 1.767H1.144c-.889 0-1.437-.99-.98-1.767z" />
                    </svg>
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill={sorting == -1 || sorting == 0 ? "#888" : "transparent"} class="bi bi-triangle-fill" viewBox="0 0 16 16" style={{ transform: "rotate(180deg)" }}>
                        <path fill-rule="evenodd" d="M7.022 1.566a1.13 1.13 0 0 1 1.96 0l6.857 11.667c.457.778-.092 1.767-.98 1.767H1.144c-.889 0-1.437-.99-.98-1.767z" />
                    </svg>
                </div>
            </div>,
            dataIndex: 'stock',
            key: 'stock',
            align: 'center',
            width: '12.5%',
            render: (_item, record) => {
                return <div className='d-flex justify-content-center align-items-center'>
                    <span>{formatNumberToCurrency(record?.sum_sellable_stock)}</span>
                </div>
            }
        },
        // {
        //     title: formatMessage({ defaultMessage: 'Giá' }),
        //     dataIndex: 'stock',
        //     key: 'stock',
        //     align: 'center',
        //     width: '9%',
        //     render: (_item, record) => {
        //         return <div className='d-flex justify-content-center align-items-center'>
        //             <span>{formatNumberToCurrency(record?.price)}</span>
        //         </div>
        //     }
        // },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            dataIndex: 'id',
            key: 'id',
            align: 'center',
            width: '12.5%',
            render: (_item, record) => {
                return <span
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                        setIds((_) => _?.filter(__ => __?.id != record?.id))
                    }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ff5629" class="bi bi-trash" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                    </svg>
                </span>
            }
        },
    ];

    return (
        <Fragment>
            <Modal
                size="xl"
                show={show}
                aria-labelledby="example-modal-sizes-title-sm"
                dialogClassName="modal-show-connect-product"
                centered
                backdrop={true}
            >
                <Modal.Header closeButton={true}>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: 'Danh sách sản phẩm đã chọn' })}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default pb-0">
                    <div className='row mb-4'>
                        <div className="col-4 input-icon" >
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tên/SKU" })}
                                style={{ height: 40 }}
                                onBlur={(e) => {
                                    setSearch({ ...search, searchText: e.target.value, page: 1 })
                                }}
                                onKeyDown={e => {
                                    if (e.keyCode == 13) {
                                        setSearch({ ...search, searchText: e.target.value, page: 1 })
                                    }
                                }}
                            />
                            <span><i className="flaticon2-search-1 icon-md ml-6" style={{ position: 'absolute', top: 20 }}></i></span>
                        </div>
                    </div>
                    <div className='mb-4 d-flex align-items-center'>
                        <span>{formatMessage({ defaultMessage: 'Đã chọn: {count} / {max}' }, { count: productSelect.length, max: tmp?.length })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Tổng số sản phẩm đã được chọn' })}
                                </Tooltip>
                            }
                        >
                            <span className="ml-2" style={{ position: 'relative', top: '-1px' }}>
                                <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </OverlayTrigger>
                        <button
                            type="button"
                            className="btn btn-primary p-1 ml-4"
                            onClick={() => {
                                setIds(ids?.filter(_ => !productSelect.some(__ => __?.id == _?.id)))
                                setProductSelect([])
                            }}
                            style={{ width: 80 }}
                            disabled={productSelect?.length == 0}
                        >
                            {formatMessage({ defaultMessage: 'Xoá' })}
                        </button>
                    </div>
                    <div>
                        <div style={{ position: 'relative' }}>
                            <Table
                                className="upbase-table"
                                columns={columns}
                                data={[...data].sort((a, b) => {
                                    if (sorting == 0) return 0;
                                    if (sorting == 1) return a?.sum_sellable_stock - b?.sum_sellable_stock;
                                    return b?.sum_sellable_stock - a?.sum_sellable_stock
                                })}
                                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}</span>
                                </div>}
                                tableLayout="auto"
                                scroll={{ y: 350 }}
                                sticky={{ offsetHeader: 0 }}
                            />
                        </div>
                        {data?.length > 0 && (
                            <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                                <PaginationModal
                                    page={search.page}
                                    totalPage={totalPage}
                                    quickAdd={false}
                                    limit={search.limit}
                                    totalRecord={totalRecord}
                                    count={data?.length}
                                    onPanigate={(page) => setSearch({ ...search, page: page })}
                                    onSizePage={(limit) => setSearch({ ...search, limit: Number(limit), page: 1 })}
                                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
                                />
                            </div>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                    <div className="form-group">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                                setSearch({
                                    searchText: '',
                                    page: 1,
                                    limit: 25,
                                })
                                setProductSelect([])
                                onHide();
                            }}
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Đóng' })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Fragment>
    )
};

export default memo(ModalListSelectedProductStoreList);