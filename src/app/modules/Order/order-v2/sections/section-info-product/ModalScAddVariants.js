import { useLazyQuery, useQuery } from "@apollo/client";
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import React, { Fragment, useCallback, useMemo, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../../../_metronic/_helpers';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import InfoProduct from '../../../../../../components/InfoProduct';
import Pagination from '../../../../../../components/PaginationModal';
import query_scGetProductVariants from "../../../../../../graphql/query_scGetProductVariants2";
import query_sme_catalog_product_variant_order_create from "../../../../../../graphql/query_sme_catalog_product_variant_order_create";
import { formatNumberToCurrency } from '../../../../../../utils';
import { TooltipWrapper } from "../../../../Finance/payment-reconciliation/common/TooltipWrapper";
import ModalCombo from "../../../../Products/products-list/dialog/ModalCombo";
import { CloseIcon } from "../../Icon";
import { LIMIT_ADD_VARIANT, getScVariantAsset, getScVariantName } from "../../helpers";

const ModalScAddVariants = ({
    show,
    onHide,
    items,
    onAddVariantsOrder,
    store,
    currentNumberVariant = 0
}) => {
    const [dataCombo, setDataCombo] = useState(null);
    const { formatMessage } = useIntl();
    const LIMIT = LIMIT_ADD_VARIANT - currentNumberVariant
    const [variantSelect, setVariantSelect] = useState([]);
    const [mapSmeVariant, setMapSmeVariant] = useState({})
    const [search, setSearch] = useState({
        searchText: null,
        searchType: '',
        page: 1,
        limit: 20,
    });

    const { data, loading: loadingScVariants } = useQuery(query_scGetProductVariants, {
        variables: {
            per_page: search.limit,
            page: search.page,
            q: !!search.searchText ? search.searchText : '',
            store_id: store?.value ? store?.value : null,
            filter_map_sme: 1,
            is_draft: 2,
            order_by: {
                column: 'created_at'
            },
            is_virtual: 0
        },
        fetchPolicy: 'network-only',
    });

    const [getSmeVariantByIds, { loading: loadingSmeVariant }] = useLazyQuery(query_sme_catalog_product_variant_order_create)
    const loading = loadingScVariants || loadingSmeVariant
    const totalRecord = data?.scGetProductVariants?.total || 0;
    const totalPage = Math.ceil(totalRecord / search.limit);

    const scVariants = useMemo(() => {
        const _scVariants = data?.scGetProductVariants?.variants || []
        const ids = _scVariants.map(_ => _?.sme_product_variant_id)
        if (!!ids.length)
            getSmeVariantByIds({
                variables: {
                    where: {
                        id: { _in: ids?.filter(Boolean) },
                    },
                }
            }).then(({ data }) => {
                const _smeVariants = data?.sme_catalog_product_variant || []
                const _map = { ...mapSmeVariant }
                _smeVariants.forEach(v => {
                    _map[v?.id] = v
                })
                setMapSmeVariant(_map)
            })
        return _scVariants
    }, [data?.scGetProductVariants?.variants])

    const isSelectedAll = useMemo(() => {
        if (scVariants?.length == 0) return false;
        return scVariants?.every(variant => items?.some(item => item?.id == variant?.id) || variantSelect?.some(item => item?.id == variant?.id));
    }, [variantSelect, items, scVariants]);

    const handleSelectAll = (e) => {
        if (isSelectedAll) {
            setVariantSelect(prev => prev.filter(item => !scVariants?.some(variant => variant?.id == item?.id)))
        } else {
            const currentTotal = variantSelect.length + items.length;
            const data_filtered = scVariants?.filter(
                _variant => !variantSelect?.some(__ => __?.id == _variant?.id) && !items?.some(__ => __?.id == _variant?.id)
                    && !!mapSmeVariant[_variant?.sme_product_variant_id] // có liên kết với hh kho
            )?.slice(0, LIMIT - currentTotal);
            setVariantSelect(prevState => ([...prevState, ...data_filtered]));
        }
    }

    const resetData = useCallback(() => {
        setSearch({
            searchText: null,
            searchType: '',
            page: 1,
            limit: 20,
        })
        setVariantSelect([])
        onHide();
    }, []);

    const addProductFromFilter = () => {
        onAddVariantsOrder(variantSelect?.map(_ => ({ // map như này để cùng cấu trúc với hàng hoá bên kho
            variant: _,
            is_sc: true,
            _sme_variant_linked: mapSmeVariant[_?.sme_product_variant_id]
        })));
        resetData();
    }

    const onCheck = (e, record) => {
        if (e.target.checked) {
            if ((variantSelect.length + items.length) >= LIMIT) return;
            setVariantSelect(prevState => ([...prevState, record]))
        } else {
            setVariantSelect(prevState => prevState.filter(_state => _state.id !== record?.id))
        }
    }
    const columns = [
        {
            title: <div className='d-flex align-items-center'>
                <Checkbox
                    size="checkbox-md"
                    inputProps={{
                        'aria-label': 'checkbox',
                    }}
                    disabled={loading}
                    isSelected={isSelectedAll}
                    onChange={handleSelectAll}
                />
                <span className='ml-1'>{formatMessage({ defaultMessage: 'Hàng hoá sàn' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '40%',
            render: (_item, record) => {
                const [isSelected, isDisabled] = [
                    variantSelect?.map(_variant => _variant?.id).includes(record?.id) || items?.map(_variant => _variant?.id).includes(record?.id),
                    items?.map(_variant => _variant?.id).includes(record?.id)
                ];

                const __assets = getScVariantAsset(record)
                const _smeVariant = mapSmeVariant[record?.sme_product_variant_id]
                return <div className='d-flex align-items-center'>
                    {!!_smeVariant ?
                        <Checkbox
                            size="checkbox-md"
                            inputProps={{
                                'aria-label': 'checkbox',
                            }}
                            isSelected={isSelected}
                            disabled={isDisabled || loading}
                            onChange={(e) => {
                                onCheck(e, record)
                            }}
                        /> :
                        <TooltipWrapper note={formatMessage({ defaultMessage: "Sản phẩm chưa liên kết sản phẩm kho, vui lòng liên kết để thêm sản phẩm vào đơn hàng." })}>
                            <Checkbox
                                size="checkbox-md"
                                inputProps={{
                                    'aria-label': 'checkbox',
                                }}
                                isSelected={isSelected}
                                disabled
                                onChange={(e) => {
                                    onCheck(e, record)
                                }}
                            />
                        </TooltipWrapper>}
                    <Image url={__assets?.sme_url} />
                    <div className='ml-1 d-flex flex-column'>
                        <InfoProduct
                            name={record?.product?.name}
                            isSingle
                            productOrder={true}
                            url={() => {
                                window.open(`/product-stores/edit/${record?.product?.id}`, '_blank')
                            }}
                            sku={record?.sku}
                        />
                        <div className='mt-2'>
                            {getScVariantName(record)}
                        </div>
                    </div>
                </div>
            }
        },
        {
            title: <div className='d-flex align-items-center'>
                <span className='ml-1'>{formatMessage({ defaultMessage: 'Hàng hoá kho' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '40%',
            render: (_item, record) => {
                const smeVariant = mapSmeVariant[record?.sme_product_variant_id];
                if (!smeVariant) return <div />
                const __assets = smeVariant?.sme_catalog_product_variant_assets[0];
                return <div className='d-flex align-items-center'>
                    <Image url={__assets?.asset_url} />
                    <div className='ml-1 d-flex flex-column'>
                        <InfoProduct
                            name={smeVariant?.sme_catalog_product?.name}
                            isSingle
                            productOrder={true}
                            url={() => {
                                let url = "";
                                if (smeVariant?.is_combo) {
                                    url = `/products/edit-combo/${smeVariant?.sme_catalog_product?.id}`;
                                } else if (smeVariant?.attributes?.length > 0) {
                                    url = `/products/stocks/detail/${smeVariant?.id}`;
                                } else {
                                    url = `/products/edit/${smeVariant?.sme_catalog_product?.id}`;
                                }

                                window.open(url, "_blank");
                            }}
                            sku={smeVariant?.sku}
                        />
                        {!!smeVariant?.attributes?.length > 0 && <p className='mt-2' >{smeVariant?.name?.replaceAll(' + ', ' - ')}</p>}
                    </div>
                    {smeVariant?.combo_items?.length > 0 && (
                        <span
                            className='text-primary cursor-pointer'
                            style={{ minWidth: 'fit-content', marginLeft: "auto" }}
                            onClick={() => setDataCombo(smeVariant?.combo_items)}
                        >
                            Combo
                        </span>
                    )}
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn sẵn sàng bán' }),
            dataIndex: 'sellable_stock',
            key: 'sellable_stock',
            align: 'center',
            width: '20%',
            render: (_item, record) => {
                return (
                    <span>{formatNumberToCurrency(_item)}</span>
                )
            }
        }
    ];

    return (
        <Fragment>
            <ModalCombo dataCombo={dataCombo} onHide={() => setDataCombo(null)} />
            <Modal
                size="xl"
                show={show}
                aria-labelledby="example-modal-sizes-title-sm"
                dialogClassName="modal-show-connect-product"
                centered
                backdrop={true}
            >
                <Modal.Header closeButton={true}>
                    <Modal.Title className="d-flex justify-content-between w-100 align-items-center">
                        {formatMessage({ defaultMessage: 'Thêm sản phẩm' })}
                        <div className='d-flex'
                            onClick={() => { resetData() }}>
                            <CloseIcon />
                        </div>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default pb-0">
                    {/* <div className="d-flex align-items-center">
                        {formatMessage({ defaultMessage: "Gian hàng:" })}
                        <div className='d-flex align-items-center'>
                            {!!store.logo && <img src={store.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                            <span>{store.label}</span>
                        </div>
                    </div> */}
                    <div className='row my-4'>
                        <div className="col-6 input-icon" >
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên và SKU của hàng hoá sàn" })}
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
                        <span>{formatMessage({ defaultMessage: 'Đã chọn: {count} / {max}' }, { count: variantSelect.length + items.length, max: LIMIT })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Số lượng hàng hoá đã chọn' })}
                                </Tooltip>
                            }
                        >
                            <span className="ml-2" style={{ position: 'relative', top: '-1px' }}>
                                <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </OverlayTrigger>
                    </div>
                    <div>
                        <div style={{ position: 'relative' }}>
                            {loading && (
                                <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                                    <span className="spinner spinner-primary" />
                                </div>
                            )}
                            <Table
                                style={loading ? { opacity: 0.4 } : {}}
                                className="upbase-table"
                                columns={columns}
                                data={scVariants}
                                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}</span>
                                </div>}
                                tableLayout="auto"
                                scroll={{ y: 350 }}
                                sticky={{ offsetHeader: 0 }}
                            />
                        </div>
                        {scVariants?.length > 0 && (
                            <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                                <Pagination
                                    page={search.page}
                                    totalPage={totalPage}
                                    loading={loading}
                                    isAddOrder={true}
                                    quickAdd={true}
                                    limit={search.limit}
                                    totalRecord={totalRecord}
                                    count={scVariants?.length}
                                    onPanigate={(page) => setSearch({ ...search, page: page })}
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
                            onClick={resetData}
                            className="btn btn-secondary mr-4"
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Huỷ' })}
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={(variantSelect.length + items.length) == 0}
                            onClick={addProductFromFilter}
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Đồng ý' })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Fragment>
    )
};

const Image = ({ url }) => {
    return <div style={{
        backgroundColor: "#F7F7FA",
        width: 60,
        height: 60,
        borderRadius: 2,
        overflow: "hidden",
        border: "none",
        minWidth: 60,
    }}
        className="mr-6"
    >
        {!!url ? (
            <img
                src={url}
                style={{
                    width: 60,
                    height: 60,
                    objectFit: "contain",
                }}
            />
        ) : null}
    </div>
}

export default ModalScAddVariants;