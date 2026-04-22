/* eslint-disable no-unused-expressions */
import { useQuery } from '@apollo/client';
import React, { useMemo, useState } from 'react'
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import PaginationModal from '../../../../../components/PaginationModal';
import Select from 'react-select';
import query_sme_catalog_product_v3 from '../../../../../graphql/query_sme_catalog_product_v3';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import InfoProduct from '../../../../../components/InfoProduct';
import query_sme_catalog_product_tags from '../../../../../graphql/query_sme_catalog_product_tags';
import PopupProductConnectVariant from '../component/PopupProductConnectVariant';

const STYLE = {
    display: "grid",
    gridTemplateColumns: "3fr 5fr 2fr",
    fontSize: "14px",
    fontWeight: 600,
    background: "#e5e5ea",
    padding: "8px",
    gap: "8px",
    gridGap: "8px"
}
const SPLIT_CHAR = ";"
/** 
 ** alreadyAdded: sme_catalog_product nhưng trong variant có thêm field _disable 
 ** dataStore: truyền vào để hiện thông tin liên kết hàng hoá (query_sc_stores_basic)
 */
const AddProductsModal = ({ onAddVariants, show, onHide, alreadyAdded = [], dataStore }) => {
    const { formatMessage } = useIntl()
    // const [ids, setIds] = useState({}) // [key: string] : bool
    const [selected, setSelected] = useState(JSON.parse(JSON.stringify(alreadyAdded)) ?? [])
    const [showProductConectVariant, setShowProductConnectVariant] = useState(null) // variant id
    const [search, setSearch] = useState({
        searchText: null,
        searchType: '',
        tag: [],
        page: 1,
        limit: 10,
    });

    const { data: dataProductTags } = useQuery(query_sme_catalog_product_tags, {
        fetchPolicy: 'cache-and-network'
    });

    const optionsProductTag = useMemo(
        () => {
            if (!dataProductTags) return [];
            return dataProductTags?.sme_catalog_product_tags?.map(
                _tag => ({
                    value: _tag?.id,
                    label: _tag.title
                })
            );
        }, [dataProductTags]
    )

    let whereCondition = useMemo(
        () => {
            const _in_search = (search?.searchText || "").split(SPLIT_CHAR).map(_ => _?.trim()).filter(Boolean)
            return {
                ...(!!search.searchText ? (
                    _in_search.length > 1 ?
                        {
                            _or: [{ name: { _in: _in_search } },
                            { sku: { _in: _in_search } },
                            { sme_catalog_product_variants: { sku: { _in: _in_search } } }],
                        } :
                        {
                            _or: [{ name: { _ilike: `%${search.searchText.trim()}%` } },
                            { sku: { _ilike: `%${search.searchText.trim()}%` } },
                            { sme_catalog_product_variants: { sku: { _ilike: `%${search.searchText.trim()}%` } } }],
                        }
                ) : {}),
                ...(search.tag?.length > 0 ? { tags: { tag: { id: { _in: search.tag.map(t => t.value) } } } } : {}),
            }
        }, [search]
    );

    const { data, loading } = useQuery(query_sme_catalog_product_v3, {
        variables: {
            limit: search.limit,
            offset: (search.page - 1) * search.limit,
            where: whereCondition,
        },
        fetchPolicy: 'cache-and-network'
    });

    // const { data, loading } = { data: _data, loading: false }

    const totalRecord = data?.sme_catalog_product_aggregate?.aggregate?.count || 0
    const totalPage = Math.ceil(totalRecord / search.limit)
    const dataTable = useMemo(() => {
        let selected = JSON.parse(JSON.stringify(alreadyAdded)) // xử lý vđề tham chiếu
        const __ = data?.sme_catalog_product?.map(p => {
            const productAdded = selected?.find(pa => pa?.id == p?.id)
            const _variants = p?.sme_catalog_product_variants?.filter(v => !v?.product_status_id); // && !!v?.attributes?.length
            if (!!productAdded) {
                const variantAdded = productAdded?.sme_catalog_product_variants?.filter(a => !!_variants?.some(_ => _?.id == a?.id)) // filter lại theo data thực tế
                productAdded.sme_catalog_product_variants = variantAdded;
            }
            return { ...p, sme_catalog_product_variants: _variants }
        })
        return __
    }, [data, alreadyAdded])

    const [selectNumber, isSelectAll] = useMemo(() => {
        const _selectNumber = selected?.map(p => p?.sme_catalog_product_variants)?.flat()?.length // số lượng variant được chọn
        const _isSelectAll = selected?.filter(ps => dataTable?.some(_ => _?.id == ps?.id))
            ?.map(p => p?.sme_catalog_product_variants)?.flat()?.length
            == dataTable?.map(p => p?.sme_catalog_product_variants)?.flat()?.length; // số lượng variant được chọn và số lượng variant trên giao diện là bằng nhau thì là select all
        return [_selectNumber,// đếm theo hàng hoá
            _isSelectAll
        ]
    }, [selected, dataTable])

    return (
        <Modal
            size="lg"
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="modal-show-connect-product"
            centered
            backdrop={true}
        >
            <Modal.Header closeButton={true}>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Thêm sản phẩm kho' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default pb-0">
                <div className='row mb-4'>
                    <OverlayTrigger overlay={
                        <Tooltip>
                            {formatMessage({ defaultMessage: `Tìm 1 hoặc nhiều Tên/SKU, cách nhau bởi dấu \"${SPLIT_CHAR}\"` })}
                        </Tooltip>
                    }>
                        <div className="col-7 input-icon" >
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
                    </OverlayTrigger>
                    <div className="col-5">
                        <Select
                            className="w-100"
                            placeholder={formatMessage({ defaultMessage: "Chọn tag" })}
                            isMulti
                            isClearable
                            value={search?.tag}
                            styles={{
                                container: (styles) => ({
                                    ...styles,
                                    zIndex: 9
                                }),
                            }}
                            is
                            onChange={values => {
                                setSearch({ ...search, tag: values ?? [], page: 1 })
                            }}
                            options={optionsProductTag}
                        />
                    </div>
                </div>

                <p>
                    {formatMessage({ defaultMessage: "Đã chọn:" })} {selectNumber}
                </p>
                <div className='d-flex' style={{ width: "100%" }}>
                    <div style={{
                        border: "1px solid #C4C4C4",
                        width: "100%",
                        position: "relative"  // phải giữ css này để xử lý hover vào liên kết thì hiện popup đúng vị trí
                    }}>
                        <div style={STYLE}>
                            <div className='d-flex'>
                                <Checkbox
                                    size='checkbox-md'
                                    inputProps={{
                                        'aria-label': 'checkbox',
                                    }}
                                    isSelected={isSelectAll}
                                    onChange={(e) => {
                                        const check = e.target.checked
                                        let _selected = [...selected];
                                        if (check) {
                                            // handle check
                                            dataTable?.forEach(p => {
                                                const idx = _selected?.findIndex(s => s?.id == p?.id);
                                                if (idx > -1) {
                                                    // có rồi thì xử lý variant
                                                    _selected[idx].sme_catalog_product_variants = p?.sme_catalog_product_variants?.map(v => {
                                                        const va = _selected[idx].sme_catalog_product_variants?.find(_ => _?.id == v?.id)
                                                        if (!!va) return va;
                                                        return v
                                                    })
                                                }
                                                else _selected.push(JSON.parse(JSON.stringify(p))) // chưa có thì push thêm vào
                                            })
                                        }
                                        else {
                                            // handle uncheck, bỏ qua các variant có trong alreadyAdded, xử lý checkbox tại vị trí product
                                            dataTable?.forEach(p => {
                                                const idx = _selected?.findIndex(s => s?.id == p?.id);
                                                if (idx > -1) {
                                                    const variantDisabled = _selected[idx]?.sme_catalog_product_variants?.filter(v => !!v?._disable)
                                                    if (variantDisabled?.length == 0) {
                                                        // uncheck product luôn
                                                        _selected = _selected?.filter(_p => p?.id != _p?.id)
                                                    }
                                                    else {
                                                        _selected[idx].sme_catalog_product_variants = variantDisabled;
                                                    }
                                                }
                                                else {
                                                    // sẽ không xảy ra case này
                                                }
                                            })
                                        }
                                        setSelected(_selected)
                                    }}
                                />
                                <span>{formatMessage({ defaultMessage: 'Thông tin sản phẩm' })}</span>
                            </div>
                            <div style={{ fontSize: '14px' }} width="50%">{formatMessage({ defaultMessage: 'SKU' })}</div>
                            <div style={{ fontSize: '14px' }} width="20%">{formatMessage({ defaultMessage: 'Liên kết' })}</div>
                        </div>
                        {/* ------------------------------------------------------------------------------------------------------------------ */}
                        <div style={{ height: "460px", overflowY: "scroll" }}>
                            {loading &&
                                <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                                    <span className="spinner spinner-primary" />
                                </div>
                            }
                            {!loading && dataTable?.map((p, idx) => {
                                const variants = p?.sme_catalog_product_variants//?.filter(v => !v?.product_status_id)
                                const variantSelected = selected?.find(_ => _?.id == p?.id)?.sme_catalog_product_variants ?? []
                                const variantNotSelected = variants?.filter(v => !variantSelected?.some(_ => _?.id == v?.id))
                                const variantSelectedDisabled = variantSelected?.filter(_ => !!_?._disable)
                                const disableProduct = variants?.length == variantSelectedDisabled?.length; // số lượng variant đã chọn và bị disable = số lượng variant của product hiện trên giao diện
                                const caseNoVariant = variants?.length == 1 && !variants[0]?.attributes?.length
                                return <div style={{ borderBottom: "1px solid #C4C4C4" }} key={idx}>
                                    {!caseNoVariant && <div key={idx} style={{
                                        ...STYLE,
                                        background: "#fff",
                                        fontSize: "13px",
                                        fontWeight: 400,
                                    }}>
                                        <div className='d-flex align-items-center'>
                                            <Checkbox
                                                size='checkbox-md'
                                                inputProps={{
                                                    'aria-label': 'checkbox',
                                                }}
                                                isSelected={variants?.length == variantSelected?.length && !!variantSelected?.length} // chọn hết variant thì sẽ hiện tích chọn vào product
                                                onChange={(e) => {
                                                    const val = e.target.checked;
                                                    let _selected = [...selected]
                                                    const productSelected = _selected?.find(_ => _?.id == p?.id);
                                                    if (!!productSelected) {
                                                        if (val) {
                                                            productSelected?.sme_catalog_product_variants?.push(...variantNotSelected)
                                                        }
                                                        else {
                                                            if (!variantSelectedDisabled?.length) {
                                                                // không có variant nào bị disable thì lọc bỏ product luôn
                                                                _selected = _selected?.filter(_ => _?.id != p?.id)
                                                            }
                                                            else {
                                                                productSelected.sme_catalog_product_variants = variantSelectedDisabled // giữ lại những cái bị disable
                                                            }
                                                        }
                                                    }
                                                    else {
                                                        _selected.push(JSON.parse(JSON.stringify(p)))
                                                    }
                                                    setSelected(_selected)
                                                }}
                                                disabled={disableProduct}
                                            />
                                            <span className='line-clamp-single'>{p?.name}</span></div>
                                        <div></div>
                                        <div></div>
                                    </div>}
                                    {variants?.map((v, _idx) => {
                                        const k = p?.id + "/" + v?.id
                                        const _disableCheck = variantSelectedDisabled?.some(d => d?.id == v?.id) // xử lý cho trường hợp sửa quy tắc
                                        return <div key={idx + "-" + _idx}
                                            style={{
                                                ...STYLE,
                                                background: "#fff",
                                                fontSize: "13px",
                                                fontWeight: 400,
                                            }}>
                                            <div className={`d-flex align-items-center ${caseNoVariant ? "" : "pl-4"}`}>
                                                <Checkbox
                                                    size='checkbox-md'
                                                    inputProps={{
                                                        'aria-label': 'checkbox',
                                                    }}
                                                    isSelected={variantSelected?.some(_ => _?.id == v?.id)}
                                                    onChange={(e) => {
                                                        const val = e.target.checked;
                                                        let _selected = [...selected]
                                                        const productSelected = _selected?.find(_ => _?.id == p?.id);
                                                        if (!!productSelected) {
                                                            if (val) {
                                                                productSelected?.sme_catalog_product_variants?.push(v)
                                                            } else {
                                                                const _variants = productSelected?.sme_catalog_product_variants?.filter(_ => _?.id != v?.id)
                                                                if (!!_variants?.length)
                                                                    productSelected.sme_catalog_product_variants = _variants
                                                                else {
                                                                    _selected = _selected?.filter(_ => _?.id != p?.id)
                                                                }
                                                            }
                                                        }
                                                        else {
                                                            _selected.push({ ...p, sme_catalog_product_variants: [v] })
                                                        }
                                                        setSelected([..._selected])
                                                    }}
                                                    disabled={_disableCheck}
                                                />
                                                <span className='line-clamp-single'>{v?.name}</span>
                                            </div>
                                            <InfoProduct
                                                sku={v?.sku || '--'}
                                                isSingle
                                                productOrder
                                            />
                                            <div>
                                                <span className='text-primary'
                                                    style={{ cursor: "pointer" }}
                                                    onMouseEnter={(e) => {
                                                        let anchor = "left"
                                                        if (window.innerWidth < 1560) anchor = "top"
                                                        if (!!v?.sc_variant_linked?.length) {
                                                            setShowProductConnectVariant({ id: v?.id, top: e.currentTarget.offsetTop, anchor })
                                                        }
                                                    }}>{v?.sc_variant_linked?.length} liên kết</span>
                                            </div>
                                        </div>
                                    })
                                    }
                                </div>
                            })}
                        </div>
                    </div>
                    <div style={{ position: "relative", width: 0, overflow: 'visible' }}>
                        {!!showProductConectVariant &&
                            <div style={{
                                position: "absolute",
                                background: "#fff",
                                top: showProductConectVariant?.anchor == "left" ? showProductConectVariant?.top - 16 + "px" : showProductConectVariant?.top + 32 + "px",
                                zIndex: 1,
                                width: "460px",
                                left: showProductConectVariant?.anchor == "left" ? "-80px" : "-470px",
                                padding: "16px",
                                boxShadow: "0 0rem 1rem #0000001c",
                                borderRadius: "6px"
                            }}
                                onMouseLeave={() => {
                                    setShowProductConnectVariant(null)
                                }}
                            >
                                <div style={{
                                    width: "0px",
                                    height: "0px",
                                    borderStyle: 'solid',
                                    borderWidth: "0 12px 12px 12px",
                                    borderColor: "transparent transparent #fff transparent",
                                    transform: showProductConectVariant?.anchor == "left" ? "rotate(270deg)" : "rotate(0)",
                                    position: "absolute",
                                    left: showProductConectVariant?.anchor == "left" ? "-16px" : "330px",
                                    top: showProductConectVariant?.anchor == "left" ? "16px" : "-11px"
                                }} />
                                <PopupProductConnectVariant
                                    dataStore={dataStore}
                                    onHide={() => { setShowProductConnectVariant(null) }}
                                    variantId={showProductConectVariant?.id} />
                            </div>}
                    </div>
                </div>

                {dataTable?.length > 0 &&
                    <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                        <PaginationModal
                            page={search.page}
                            totalPage={totalPage}
                            loading={loading}
                            quickAdd={false}
                            limit={search.limit}
                            totalRecord={totalRecord}
                            lite
                            count={dataTable?.length}
                            onPanigate={(page) => setSearch({ ...search, page: page })}
                            onSizePage={(limit) => setSearch({ ...search, limit: Number(limit), page: 1 })}
                            emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
                        />
                    </div>}
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={() => {
                            // setIds({});
                            onHide()
                        }}
                        className="btn btn-secondary mr-4"
                        style={{ width: 120 }}
                    >
                        {formatMessage({ defaultMessage: 'Huỷ' })}
                    </button>
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={false}
                        onClick={() => {
                            onAddVariants(selected);
                            onHide()
                        }}
                        style={{ width: 120 }}
                    >
                        {formatMessage({ defaultMessage: 'Đồng ý' })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
}

export default AddProductsModal