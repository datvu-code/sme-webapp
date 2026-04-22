import { useQuery } from "@apollo/client";
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import React, { Fragment, useCallback, useMemo, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import InfoProduct from '../../../../../components/InfoProduct';
import Pagination from '../../../../../components/PaginationModal';
import query_ScGetSmeProducts from "../../../../../graphql/query_ScGetSmeProducts";
import { formatNumberToCurrency } from '../../../../../utils';
import { MAIN_IMAGE_TYPE } from "./ProductSection";

const DEFAULT_CHANNEL = "tiktok";

const getProductAsset = (product) => {
    if (!product?.productAssets || product.productAssets.length === 0) {
        return null;
    }
    const mainImage = product.productAssets.find(asset => asset.type === MAIN_IMAGE_TYPE);
    if (mainImage) {
        return mainImage;
    }

    const sortedAssets = [...product.productAssets].sort((a, b) => (a.position || 0) - (b.position || 0));
    return sortedAssets[0] || null;
};

const ModalSCAddVariants = ({
    show,
    onHide,
    selectedProducts = [],
    onAddProducts,
    storeId,
    limit = 100
}) => {
    const { formatMessage } = useIntl();
    const [productSelect, setProductSelect] = useState([]);
    const [search, setSearch] = useState({
        searchText: null,
        searchType: '',
        page: 1,
        limit: 20,
    });

    const { data, loading: loadingScVariants } = useQuery(query_ScGetSmeProducts, {
        variables: {
            connector_channel_code: DEFAULT_CHANNEL,
            per_page: search.limit,
            page: search.page,
            q: !!search.searchText ? search.searchText : '',
            store_id: storeId ? storeId : null,
            is_draft: 2,
            status: 10, // trang thái: đang hoạt động
            order_by: {
                column: 'created_at'
            },
            is_virtual: 0
        },
        fetchPolicy: 'network-only',
    });

    const loading = loadingScVariants;
    const totalRecord = data?.ScGetSmeProducts?.total || 0;
    const totalPage = Math.ceil(totalRecord / search.limit);

    const products = data?.ScGetSmeProducts?.products || [];

    const isSelectedAll = useMemo(() => {
        if (products?.length === 0) return false;
        return products?.every(product => 
            selectedProducts?.some(item => item?.id === product?.id) || 
            productSelect?.some(item => item?.id === product?.id)
        );
    }, [productSelect, selectedProducts, products]);

    const handleSelectAll = (e) => {
        if (isSelectedAll) {
            setProductSelect(prev => prev.filter(item => 
                !products?.some(product => product?.id === item?.id)
            ));
        } else {
            const currentTotal = productSelect.length + selectedProducts.length;
            const data_filtered = products?.filter(
                _product => 
                    !productSelect?.some(__ => __?.id === _product?.id) && 
                    !selectedProducts?.some(__ => __?.id === _product?.id)
            )?.slice(0, limit - currentTotal);
            setProductSelect(prevState => ([...prevState, ...data_filtered]));
        }
    };

    const resetData = useCallback(() => {
        setSearch({
            searchText: null,
            searchType: '',
            page: 1,
            limit: 20,
        });
        setProductSelect([]);
        onHide();
    }, [onHide]);

    const addProductFromFilter = () => {
        onAddProducts(productSelect);
        resetData();
    };

    const onCheck = (e, record) => {
        if (e.target.checked) {
            if ((productSelect.length + selectedProducts.length) >= limit) return;
            setProductSelect(prevState => ([...prevState, record]));
        } else {
            setProductSelect(prevState => prevState.filter(_state => _state.id !== record?.id));
        }
    };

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
            width: '50%',
            render: (_item, record) => {
                const [isSelected, isDisabled] = [
                    productSelect?.map(_product => _product?.id).includes(record?.id) || 
                    selectedProducts?.map(_product => _product?.id).includes(record?.id),
                    selectedProducts?.map(_product => _product?.id).includes(record?.id)
                ];

                const __assets = getProductAsset(record);
                return (
                    <div className='d-flex align-items-center'>
                        <Checkbox
                            size="checkbox-md"
                            inputProps={{
                                'aria-label': 'checkbox',
                            }}
                            isSelected={isSelected}
                            disabled={isDisabled || loading}
                            onChange={(e) => {
                                onCheck(e, record);
                            }}
                        />
                        <Image url={__assets?.sme_url} />
                        <div className='ml-1 d-flex flex-column'>
                            <InfoProduct
                                name={record?.name}
                                isSingle
                                productOrder={true}
                                url={() => {
                                    window.open(`/product-stores/edit/${record?.id}`, '_blank');
                                }}
                                sku={record?.sku}
                            />
                        </div>
                    </div>
                );
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá bán lẻ' }),
            dataIndex: 'price',
            key: 'price',
            align: 'center',
            width: '25%',
            render: (_item, record) => {
                return (
                    <span>
                        {formatNumberToCurrency(record?.price || 0)} đ
                    </span>
                );
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn sẵn sàng bán' }),
            dataIndex: 'stock_on_hand',
            key: 'stock_on_hand',
            align: 'center',
            width: '25%',
            render: (_item, record) => {
                return (
                    <span>{formatNumberToCurrency(record?.stock_on_hand || 0)}</span>
                );
            }
        }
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
                    <Modal.Title className="d-flex justify-content-between w-100 align-items-center">
                        {formatMessage({ defaultMessage: 'Thêm sản phẩm' })}
                        <div className='d-flex' onClick={() => { resetData() }}>
                            <span style={{ cursor: 'pointer', fontSize: '20px' }}>×</span>
                        </div>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default pb-0">
                    <div className='row my-4'>
                        <div className="col-6 input-icon">
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên và SKU của sản phẩm sàn" })}
                                style={{ height: 40 }}
                                onBlur={(e) => {
                                    setSearch({ ...search, searchText: e.target.value, page: 1 });
                                }}
                                onKeyDown={e => {
                                    if (e.keyCode === 13) {
                                        setSearch({ ...search, searchText: e.target.value, page: 1 });
                                    }
                                }}
                            />
                            <span>
                                <i className="flaticon2-search-1 icon-md ml-6" style={{ position: 'absolute', top: 20 }}></i>
                            </span>
                        </div>
                    </div>
                    <div className='mb-4 d-flex align-items-center'>
                        <span>
                            {formatMessage(
                                { defaultMessage: 'Đã chọn: {count} / {max}' }, 
                                { count: productSelect.length + selectedProducts.length, max: limit }
                            )}
                        </span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Số lượng hàng hoá đã chọn' })}
                                </Tooltip>
                            }
                        >
                            <span className="ml-2" style={{ position: 'relative', top: '-1px' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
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
                                emptyText={
                                    <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}</span>
                                    </div>
                                }
                                tableLayout="auto"
                                scroll={{ y: 350 }}
                                sticky={{ offsetHeader: 0 }}
                            />
                        </div>
                        {products?.length > 0 && (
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
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }}>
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
                            disabled={(productSelect.length + selectedProducts.length) === 0}
                            onClick={addProductFromFilter}
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Đồng ý' })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Fragment>
    );
};

const Image = ({ url }) => {
    return (
        <div
            style={{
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
                    alt="product"
                />
            ) : null}
        </div>
    );
};

export default ModalSCAddVariants;

