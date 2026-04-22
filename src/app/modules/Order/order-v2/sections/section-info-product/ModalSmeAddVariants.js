import { useQuery } from "@apollo/client";
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useCallback, useMemo, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../../../_metronic/_helpers';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import InfoProduct from '../../../../../../components/InfoProduct';
import Pagination from '../../../../../../components/PaginationModal';
import query_sme_catalog_inventory_items_2 from '../../../../../../graphql/query_sme_catalog_inventory_items_2';
import { formatNumberToCurrency } from '../../../../../../utils';
import ModalCombo from "../../../../Products/products-list/dialog/ModalCombo";
import { CloseIcon } from "../../Icon";
import { useOrderContext } from "../../OrderV2Context";
import { LIMIT_ADD_VARIANT, getDefaultWh } from "../../helpers";
import { useFormikContext } from "formik";
import { ORDER_V2_KEYS } from "../../scripts";

const ModalSmeAddVariants = ({
    show,
    onHide,
    addGift,
    items,
    onAddVariantsOrder,
    currentNumberVariant = 0,
    is_auto_routing = 0 // vì component này được dùng ở nhiều chỗ nên để mặc định là Chỉ định kho vật lý
}) => {
    const [dataCombo, setDataCombo] = useState(null);
    const { formatMessage } = useIntl();
    const { smeWarehouseSelected, optionsSmeWarehouse } = useOrderContext();
    const {values} = useFormikContext();
    const LIMIT = LIMIT_ADD_VARIANT - currentNumberVariant
    const [variantSelect, setVariantSelect] = useState([]);
    const [search, setSearch] = useState({
        searchText: null,
        searchType: '',
        page: 1,
        limit: 20,
    });

    const { data: dataItems, loading } = useQuery(query_sme_catalog_inventory_items_2, {
        variables: {
            limit: search.limit,
            offset: (search.page - 1) * search.limit,
            where: {
                ...(!!search.searchText ? {
                    _or: [
                        { variant: { sme_catalog_product: { name: { _ilike: `%${search.searchText.trim()}%` } } } },
                        { variant: { sku: { _ilike: `%${search.searchText.trim()}%` } } },
                    ],
                } : ""),
                // tự động điều phối thì gửi kho mặc định lên
                sme_store_id: {
                    _eq: is_auto_routing == 1 ? getDefaultWh(optionsSmeWarehouse)?.value : smeWarehouseSelected?.value ///
                }
                ,
                variant: 
                { 
                    product_status_id: { _is_null: true },
                    sme_brand_id: { _eq: values[ORDER_V2_KEYS.store]?.sme_brand_id }
                    
                }
            },
            order_by: {
                updated_at: 'desc',
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    let totalRecord = dataItems?.sme_catalog_inventory_items_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / search.limit);

    const isSelectedAll = useMemo(() => {
        if (!dataItems || dataItems?.sme_catalog_inventory_items?.length == 0) return false;
        return dataItems?.sme_catalog_inventory_items?.every(variant => items?.some(item => item?.variant?.id == variant?.variant?.id) || variantSelect?.some(item => item?.variant?.id == variant?.variant?.id));
    }, [variantSelect, items, dataItems]);

    const products = useMemo(() => {
        return (dataItems?.sme_catalog_inventory_items || []).map(prev => ({
            ...prev, variant: {
                ...prev?.variant,
                is_gift: addGift
            }
        }))
    }, [dataItems?.sme_catalog_inventory_items])

    const handleSelectAll = (e) => {
        if (isSelectedAll) {
            setVariantSelect(prev => prev.filter(item => !products?.some(variant => variant?.variant?.id == item?.variant?.id)))
        } else {
            const currentTotal = variantSelect.length + items.length;
            const data_filtered = products?.filter(
                _variant => !variantSelect?.some(__ => __?.variant?.id == _variant?.variant?.id) && !items?.some(__ => __?.variant?.id == _variant?.variant?.id)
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

    const addProductFromFilter = useCallback(
        () => {
            onAddVariantsOrder(variantSelect);
            resetData();
        }, [variantSelect]
    );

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
                <span className='ml-1'>{formatMessage({ defaultMessage: 'Hàng hoá kho' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '80%',
            render: (_item, record) => {
                const [isSelected, isDisabled] = [
                    variantSelect?.map(_variant => _variant?.variant?.id).includes(record?.variant?.id) || items?.map(_variant => _variant?.variant?.id).includes(record?.variant?.id),
                    items?.map(_variant => _variant?.variant?.id).includes(record?.variant?.id)
                ];

                const __assets = record?.variant.sme_catalog_product_variant_assets[0];
                return <div className='d-flex align-items-center'>
                    <Checkbox
                        size="checkbox-md"
                        inputProps={{
                            'aria-label': 'checkbox',
                        }}
                        isSelected={isSelected}
                        disabled={isDisabled || loading}
                        onChange={(e) => {
                            if (e.target.checked) {
                                if ((variantSelect.length + items.length) >= LIMIT) return;
                                setVariantSelect(prevState => ([...prevState, record]))
                            } else {
                                setVariantSelect(prevState => prevState.filter(_state => _state.variant?.id !== record?.variant?.id))
                            }
                        }}
                    />
                    <div style={{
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
                        {!!__assets ? (
                            <img
                                src={__assets.asset_url}
                                style={{
                                    width: 60,
                                    height: 60,
                                    objectFit: "contain",
                                }}
                            />
                        ) : null}
                    </div>
                    <div className='ml-1 d-flex flex-column'>
                        <InfoProduct
                            name={record?.variant?.sme_catalog_product?.name}
                            isSingle
                            productOrder={true}
                            url={() => {
                                let url = "";
                                if (record?.variant?.is_combo) {
                                    url = `/products/edit-combo/${record?.variant?.sme_catalog_product?.id}`;
                                } else if (record?.variant?.attributes?.length > 0) {
                                    url = `/products/stocks/detail/${record?.variant?.id}`;
                                } else {
                                    url = `/products/edit/${record?.variant?.sme_catalog_product?.id}`;
                                }

                                window.open(url, "_blank");
                            }}
                            sku={record?.variant?.sku}
                        />
                        {!!record?.variant?.attributes?.length > 0 && <p className='font-weight-normal mb-2 text-secondary-custom' >{record?.variant?.name?.replaceAll(' + ', ' - ')}</p>}
                    </div>
                    {record?.variant?.combo_items?.length > 0 && (
                        <span
                            className='text-primary cursor-pointer'
                            style={{ minWidth: 'fit-content', marginLeft: "auto" }}
                            onClick={() => setDataCombo(record?.variant?.combo_items)}
                        >
                            Combo
                        </span>
                    )}
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn sẵn sàng bán' }),
            dataIndex: 'id',
            key: 'id',
            align: 'center',
            width: '20%',
            render: (_item, record) => {
                let stockAvaiable = 0;
                record?.variant?.inventories
                    ?.filter(iv => is_auto_routing ? true : (iv?.sme_store_id == smeWarehouseSelected?.value))
                    ?.forEach(iv => { stockAvaiable += iv?.stock_available })

                return (
                    <span>{formatNumberToCurrency(stockAvaiable)}</span>
                )
            }
        }
    ];

    return (
        <Fragment>
            {!!dataCombo && <ModalCombo onHide={() => setDataCombo(null)} dataCombo={dataCombo} />}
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
                    {/* <div>
                        {formatMessage({ defaultMessage: "Kho vật lý:" })} {smeWarehouseSelected?.label || formatMessage({ defaultMessage: "Chưa xác định" })}
                    </div> */}
                    <div className='row mb-4'>
                        <div className="col-6 input-icon" >
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên và SKU hàng hóa kho" })}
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
                                data={products}
                                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}</span>
                                </div>}
                                tableLayout="auto"
                                scroll={{ y: 350 }}
                                sticky={{ offsetHeader: 0 }}
                            />
                        </div>
                        {dataItems?.sme_catalog_inventory_items?.length > 0 && (
                            <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                                <Pagination
                                    page={search.page}
                                    totalPage={totalPage}
                                    loading={loading}
                                    isAddOrder={true}
                                    quickAdd={true}
                                    limit={search.limit}
                                    totalRecord={totalRecord}
                                    count={products?.length}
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

export default memo(ModalSmeAddVariants);