import { useFormikContext } from 'formik';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import HoverImage from '../../../../../components/HoverImage';
import InfoProduct from '../../../../../components/InfoProduct';
import { formatNumberToCurrency } from '../../../../../utils';
import AddSmeProductsModal from './AddSmeProductsModal';
import { useState } from 'react';
import { ModalConformAction } from './Modals';
import { TYPE_SC, TYPE_SME, countStockAvailable, get_sc_variant_asset } from '../config';

const TableDataMultiple = ({ dataStore }) => {
    const { values } = useFormikContext()
    if (values['item_by_type'] == TYPE_SME) {
        const mainProducts = values['products'];
        const noProduct = !mainProducts?.length
        if (noProduct) return <V1 dataStore={dataStore} />
        return <V2 dataStore={dataStore} />
    }
    if (values['item_by_type'] == TYPE_SC) {
        const mainProducts = values['scProducts'];
        const noProduct = !mainProducts?.length
        if (noProduct) return <V1 dataStore={dataStore} />
        return <V2Sc dataStore={dataStore} />
    }
    return <></>
}

const V1 = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const [ids, setIds] = useState([])
    const [search, setSearch] = useState('');
    const products = values['gifts']['multiple1'] ?? [];// data từ api sme_catalog_product
    const product_search = products?.filter(p => {
        if (!search) return true;
        const variants = (p?.sme_catalog_product_variants ?? [])?.filter(variant => {
            if (!search) return true;
            return !(!!search &&
                !p?.name?.toLowerCase()?.includes(search) &&
                !variant?.name?.toLowerCase()?.includes(search) &&
                !variant?.sku?.toLowerCase()?.includes(search))
        });
        return variants?.length > 0
    })
    const _variants = products?.map(p => p?.sme_catalog_product_variants)?.flat()
    const isSelectAll = _variants.length > 0 && _variants?.length == ids.length//ids.filter(x => data?.scGetPackages.some(order => order.id === x.id))?.length == data?.scGetPackages?.length;
    // const alreadyAdded = _variants?.map(v => ({ id: v?.id, pid: v?.product_id, draft: true, minBuy: v?.minBuy ?? 1 }))
    const alreadyAdded = products?.map(p => {
        const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: false }))
        return { ...p, sme_catalog_product_variants: variants }
    })

    const onDeleteItems = (variantIds = []) => {
        if (!!variantIds?.length && !!!values['isEditButDisable']) {
            const _products = products?.map(_p => {
                // if (p?.id != _p?.id) return _p;
                const list_variants = _p?.sme_catalog_product_variants?.filter(_v => !variantIds?.includes(_v?.id))
                if (!!list_variants?.length)
                    return { ..._p, sme_catalog_product_variants: list_variants } // xoá hàng hoá
                else return null; // xoá hết hàng hoá rồi thì xoá cả sản phẩm luôn
            })?.filter(_ => !!_)
            setFieldValue("gifts", { multiple1: _products })
        }
    }

    const onChangeMinBuy = (variant, value) => {
        if (value > 0 && !!!values['isEditButDisable']) {
            variant.minBuy = value;
            setFieldValue("__changed__", true)
            setFieldValue("gifts", { multiple1: [...products] }) // đang xử lý theo tham chiếu nên viết như này vẫn đũng
        }
    }

    return <div className="mt-4">
        <div className='row justify-content-between mt-4'>
            <div className="input-icon col-6">
                <input
                    type="text"
                    className="form-control"
                    placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                    style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                    onBlur={(e) => {
                        setSearch(e.target.value?.toLowerCase());
                    }}
                    onKeyDown={(e) => {
                        if (e.keyCode == 13) {
                            setSearch(e.target.value?.toLowerCase());
                        }
                    }}
                />
                <span>
                    <i className="flaticon2-search-1 icon-md ml-6"></i>
                </span>
            </div>
            <div className='col-6 d-flex justify-content-end'>
                <button
                    className="btn btn-primary btn-elevate"
                    disabled={!!values['isEditButDisable']}
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAddProduct(true)
                    }}
                >
                    {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                </button>
            </div>
        </div>

        <div className='d-flex align-items-center mt-3'>
            <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
            </div>
            <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!values['isEditButDisable']} onClick={() => {
                if (!!values['isEdit']) {
                    setShowModalConfirm({ action: 'delete_reward_item', ids: ids, isAll: true })
                    return
                }
                setIds([])
                onDeleteItems(ids)
            }}>
                {formatMessage({ defaultMessage: "Xoá hàng loạt" })}
            </button>
        </div>

        <table className="table table-borderless product-list table-vertical-center mt-3">
            <thead
                style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}
            >
                <tr className="font-size-lg">
                    <th style={{ fontSize: '14px' }} width="35%">
                        <div className='d-flex'>
                            <Checkbox
                                size='checkbox-md'
                                inputProps={{
                                    'aria-label': 'checkbox',
                                }}
                                isSelected={isSelectAll}
                                onChange={(e) => {
                                    if (isSelectAll) {
                                        setIds([])
                                    } else {
                                        setIds(products?.map(p => p?.sme_catalog_product_variants)?.flat()?.map(v => v?.id))
                                    }
                                }}
                                disabled={!!values['isEditButDisable']}
                            />
                            <span>{formatMessage({ defaultMessage: 'Tên hàng hoá' })}</span>
                        </div>
                    </th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giá niêm yết' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="25%">{formatMessage({ defaultMessage: 'Số lượng quà tặng' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                </tr>
            </thead>
            <tbody style={{ minHeight: "100px", position: "relative" }}>
                {!product_search?.length ?
                    <tr style={{ height: "100px" }}>
                        <span style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                            {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                        </span>
                    </tr> :
                    product_search.map((p, idx) => {
                        const variants = p?.sme_catalog_product_variants ?? [];
                        return <>
                            {
                                variants?.map((variant, _idx) => {
                                    const imgAssets = variant?.sme_catalog_product_variant_assets[0]

                                    return <tr key={_idx}>
                                        <td>
                                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                <Checkbox
                                                    size='checkbox-md'
                                                    inputProps={{
                                                        'aria-label': 'checkbox',
                                                    }}
                                                    disabled={!!values['isEditButDisable']}
                                                    isSelected={ids.includes(variant?.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setIds([...ids, variant?.id])
                                                        }
                                                        else {
                                                            setIds(ids?.filter(i => i != variant?.id))
                                                        }
                                                    }}
                                                />
                                                <div style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 68, height: 68,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 68
                                                }} className='mr-6' >
                                                    {
                                                        !!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.asset_url} />
                                                    }
                                                </div>
                                                <div className='w-100'>
                                                    <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                    {!!variant?.attributes?.length && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <p className='m-0 text-center'><b>{typeof variant.price == 'number' ? formatNumberToCurrency(variant.price) + ' đ' : '--'}</b></p>
                                        </td>
                                        <td className='text-center'>
                                            {countStockAvailable(variant?.inventories)}
                                        </td>
                                        <td>
                                            <div className='d-flex' style={{ borderRadius: 6, border: "1px solid #e5e5ea", width: "fit-content", margin: "0 auto", height: "40px" }}>
                                                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                    onClick={() => {
                                                        onChangeMinBuy(variant, variant.minBuy - 1)
                                                    }}>-</div>
                                                <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                                                    value={variant?.minBuy}
                                                    disabled={!!values['isEditButDisable']}
                                                    onChange={(e) => {
                                                        onChangeMinBuy(variant, +e.currentTarget.value)
                                                    }} />
                                                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                    onClick={() => {
                                                        onChangeMinBuy(variant, variant.minBuy + 1)
                                                    }}>+</div>
                                            </div>
                                            <div className='text-primary text-center'>{errors['multiple1-' + variant?.id]}</div>
                                        </td>
                                        <td className='text-center'>
                                            <button style={{ backgroundColor: 'transparent' }}
                                                disabled={!!values['isEditButDisable']}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    if (!!values['isEdit']) {
                                                        setShowModalConfirm({ action: 'delete_reward_item', ids: [variant?.id], isAll: false })
                                                        return;
                                                    }
                                                    onDeleteItems([variant?.id])
                                                }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                })
                            }
                        </>
                    })}
            </tbody>
        </table>

        {showAddProduct && <AddSmeProductsModal
            show={showAddProduct}
            dataStore={dataStore}
            onHide={() => setShowAddProduct(false)}
            alreadyAdded={alreadyAdded}
            onAddVariants={products => {
                const _products = products?.map(p => {
                    const productAdded = alreadyAdded.find(_ => _?.id == p?.id)
                    const vrs = p?.sme_catalog_product_variants?.map(v => {
                        const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                        return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
                    })
                    return { ...p, sme_catalog_product_variants: vrs }
                })
                setFieldValue("__changed__", true)
                setFieldValue("gifts", { multiple1: _products })
            }}
        />}

        {showModalConfirmDeleteCondItem && <ModalConformAction action={showModalConfirmDeleteCondItem} onHide={(e) => {
            if (e) {
                if (!!showModalConfirmDeleteCondItem?.isAll)
                    setIds([])
                onDeleteItems(showModalConfirmDeleteCondItem?.ids)
            }
            setShowModalConfirm(null)
        }} />}
    </div>
}

const V2 = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [showAddProduct, setShowAddProduct] = useState(null); // id của variant
    const mainProduct = values['products'] ?? [] // component này được hiện ra thì tức là trường này có data
    const [search, setSearch] = useState('');
    const sameGift = values['check_1']?.includes(1) // 1: tặng quà giống nhau

    const mainProduct_search = mainProduct?.map(p => {
        if (!search) return p;
        const variants = (p?.sme_catalog_product_variants ?? [])?.filter(variant => {
            const key = sameGift ? "multiple2" : variant?.id;
            let currentGifts = sameGift ? values['gifts']["multiple2"] : values['gifts'][key] ?? [];
            if (sameGift) { // lọc để hiện quà
                const f = currentGifts?.filter(g => {
                    return g?.name?.toLowerCase()?.includes(search) ||
                        g?.sme_catalog_product_variants?.some(gv => gv?.sku?.toLowerCase()?.includes(search) ||
                            gv?.name?.toLowerCase()?.includes(search))
                })
                return !!f?.length
            }
            else {
                // lọc để xem hiện dòng sp - quà nào
                return !!currentGifts?.filter(g => {
                    return g?.name?.toLowerCase()?.includes(search) ||
                        g?.sme_catalog_product_variants?.some(gv =>
                            gv?.sku?.toLowerCase()?.includes(search)
                            || gv?.name?.toLowerCase()?.includes(search))
                })?.length
            }
        });
        return !!variants?.length ? { ...p, sme_catalog_product_variants: variants } : null
    })?.filter(_ => !!_)

    const onChangeMinBuy = (variant, value, product) => {
        if (value > 0 && !!!values['isEditButDisable']) {
            setFieldValue("__changed__", true)
            variant.minBuy = value;
            const _gifts = values['gifts'];
            setFieldValue("gifts", _gifts) // đang xử lý theo tham chiếu nên viết như này vẫn đũng, viết như này để giữ nguyên các key khác
        }
    }

    const onOpenModalSelectGift = (key) => {
        const _gifts = values['gifts'][key] ?? [];
        // const _variants = _gifts?.map(p => p?.sme_catalog_product_variants)?.flat();
        // const _alreadyAdded = _variants?.map(v => ({ id: v?.id, pid: v?.product_id, disable: false, minBuy: v?.minBuy }))
        const _alreadyAdded = _gifts?.map(p => {
            const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: false }))
            return { ...p, sme_catalog_product_variants: variants }
        })

        setShowAddProduct({ key: key, alreadyAdded: _alreadyAdded })
    }

    const totalProductVariant = mainProduct?.map(mp => mp?.sme_catalog_product_variants)?.flat()?.length;
    return <div className="mt-4">
        <div className='row justify-content-between mt-4'>
            <div className="input-icon col-6">
                <input
                    type="text"
                    className="form-control"
                    placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                    style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                    onBlur={(e) => {
                        setSearch(e.target.value?.toLowerCase());
                    }}
                    onKeyDown={(e) => {
                        if (e.keyCode == 13) {
                            setSearch(e.target.value?.toLowerCase());
                        }
                    }}
                />
                <span>
                    <i className="flaticon2-search-1 icon-md ml-6"></i>
                </span>
            </div>
        </div>

        <table className="table table-borderless product-list table-vertical-center mt-3">
            <thead
                style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}
            >
                <tr className="font-size-lg">
                    <th style={{ fontSize: '14px' }} width="30%">
                        <div className='d-flex'>
                            <span>{formatMessage({ defaultMessage: 'Sản phẩm chính' })}</span>
                        </div>
                    </th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="30%">{formatMessage({ defaultMessage: 'Sản phẩm quà tặng' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="20%">{formatMessage({ defaultMessage: 'Số lượng quà tặng' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                </tr>
            </thead>
            <tbody style={{ minHeight: "100px", position: "relative" }}>
                {!mainProduct_search?.length ?
                    <tr style={{ height: "100px" }}>
                        <span style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                            {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                        </span>
                    </tr> :
                    mainProduct_search.map((p, idx) => {
                        const variants = p?.sme_catalog_product_variants ?? [];
                        return <>
                            {
                                variants?.map((variant, _idx) => {
                                    const imgAssets = variant?.sme_catalog_product_variant_assets[0]
                                    const key = sameGift ? "multiple2" : variant?.id;
                                    let currentGifts = sameGift ? values['gifts']["multiple2"] : values['gifts'][key] ?? [];

                                    return <tr key={_idx}>
                                        <td>
                                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                <div style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 68, height: 68,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 68
                                                }} className='mr-6' >
                                                    {
                                                        !!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.asset_url} />
                                                    }
                                                </div>
                                                <div className='w-100'>
                                                    <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                    {!!variant?.attributes?.length && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        {!!sameGift ?
                                            (_idx == 0 && idx == 0 &&
                                                <>
                                                    <td style={{ borderRight: "none", borderLeft: "none" }} colSpan={3} rowSpan={totalProductVariant}>
                                                        {!currentGifts?.length
                                                            ? (!search ? <span
                                                                className='text-primary'
                                                                style={{ cursor: "pointer" }}
                                                                onClick={() => {
                                                                    if (!!!values['isEditButDisable'])
                                                                        onOpenModalSelectGift(key)
                                                                }}>
                                                                {formatMessage({ defaultMessage: "Chọn sản phẩm quà tặng" })}
                                                            </span> : <span>
                                                                {formatMessage({ defaultMessage: "Không tìm thấy quà tặng" })}
                                                            </span>)
                                                            : <div>
                                                                {
                                                                    currentGifts?.map(gp => {
                                                                        const gv = gp?.sme_catalog_product_variants ?? [];
                                                                        return <>
                                                                            {gv?.map((v, i) => {
                                                                                return <GiftItem gift={v} key={i} gp={gp} onChangeMinBuy={onChangeMinBuy} index={i} errors={errors} />
                                                                            })}
                                                                        </>
                                                                    })
                                                                }
                                                            </div>
                                                        }
                                                    </td>
                                                    <td className='text-center' style={{ borderLeft: "none" }} rowSpan={totalProductVariant}>
                                                        {!!currentGifts?.length && <span
                                                            className='text-primary'
                                                            style={{ cursor: "pointer" }}
                                                            onClick={() => {
                                                                if (!!!values['isEditButDisable'])
                                                                    onOpenModalSelectGift(key)
                                                            }}>
                                                            Sửa
                                                        </span>}
                                                    </td>
                                                </>
                                            ) : <>
                                                <td style={{ borderRight: "none", borderLeft: "none" }} colSpan={3}>
                                                    {!currentGifts?.length
                                                        ? <span
                                                            className='text-primary'
                                                            style={{ cursor: "pointer" }}
                                                            onClick={() => {
                                                                if (!!!values['isEditButDisable'])
                                                                    onOpenModalSelectGift(key)
                                                            }}>
                                                            Chọn sản phẩm quà tặng
                                                        </span>
                                                        : <div>
                                                            {
                                                                currentGifts?.map(gp => {
                                                                    const gv = gp?.sme_catalog_product_variants ?? [];
                                                                    return <>
                                                                        {gv?.map((v, i) => {
                                                                            return <GiftItem gift={v} key={i} gp={gp} onChangeMinBuy={onChangeMinBuy} index={i} errors={errors} product={variant} />
                                                                        })}
                                                                    </>
                                                                })
                                                            }
                                                        </div>
                                                    }
                                                </td>
                                                <td className='text-center' style={{ borderLeft: "none" }} >
                                                    {!!currentGifts?.length && <span
                                                        className='text-primary'
                                                        style={{ cursor: "pointer" }}
                                                        onClick={() => {
                                                            if (!!!values['isEditButDisable'])
                                                                onOpenModalSelectGift(key)
                                                        }}>
                                                        Sửa
                                                    </span>}
                                                </td>
                                            </>}
                                    </tr>
                                })
                            }
                        </>
                    })}
            </tbody>
        </table>

        {showAddProduct && <AddSmeProductsModal
            show={showAddProduct}
            dataStore={dataStore}
            onHide={() => setShowAddProduct(null)}
            alreadyAdded={showAddProduct?.alreadyAdded}
            onAddVariants={products => {
                const _products = products?.map(p => {
                    const productAdded = showAddProduct?.alreadyAdded.find(_ => _?.id == p?.id)
                    const vrs = p?.sme_catalog_product_variants?.map(v => {
                        const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                        return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
                    })
                    return { ...p, sme_catalog_product_variants: vrs }
                })
                const gf = values['gifts']
                setFieldValue("__changed__", true)
                setFieldValue("gifts", { ...gf, [showAddProduct?.key]: _products })
            }}
        />}
    </div>
}

const V2Sc = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [showAddProduct, setShowAddProduct] = useState(null); // id của variant
    const mainProduct = values['scProducts'] ?? [] // component này được hiện ra thì tức là trường này có data
    const [search, setSearch] = useState('');
    const sameGift = values['check_1']?.includes(1) // 1: tặng quà giống nhau

    const mainProduct_search = mainProduct?.map(p => {
        if (!search) return p;
        const variants = (p?.productVariants ?? [])?.filter(variant => {
            const key = sameGift ? "multiple2" : variant?.id;
            let currentGifts = sameGift ? values['gifts']["multiple2"] : values['gifts'][key] ?? [];
            if (sameGift) { // lọc để hiện quà
                const f = currentGifts?.filter(g => {
                    return g?.name?.toLowerCase()?.includes(search) ||
                        g?.sme_catalog_product_variants?.some(gv => gv?.sku?.toLowerCase()?.includes(search) ||
                            gv?.name?.toLowerCase()?.includes(search))
                })
                return !!f?.length
            }
            else {
                // lọc để xem hiện dòng sp - quà nào
                return !!currentGifts?.filter(g => {
                    return g?.name?.toLowerCase()?.includes(search) ||
                        g?.sme_catalog_product_variants?.some(gv =>
                            gv?.sku?.toLowerCase()?.includes(search)
                            || gv?.name?.toLowerCase()?.includes(search))
                })?.length
            }
        });
        return !!variants?.length ? { ...p, productVariants: variants } : null
    })?.filter(_ => !!_)

    const onChangeMinBuy = (variant, value, product) => {
        if (value > 0 && !!!values['isEditButDisable']) {
            setFieldValue("__changed__", true)
            variant.minBuy = value;
            const _gifts = values['gifts'];
            setFieldValue("gifts", _gifts) // đang xử lý theo tham chiếu nên viết như này vẫn đũng, viết như này để giữ nguyên các key khác
        }
    }

    const onOpenModalSelectGift = (key) => {
        const _gifts = values['gifts'][key] ?? [];
        // const _variants = _gifts?.map(p => p?.productVariants)?.flat();
        // const _alreadyAdded = _variants?.map(v => ({ id: v?.id, pid: v?.product_id, disable: false, minBuy: v?.minBuy }))
        const _alreadyAdded = _gifts?.map(p => {
            const variants = (p?.productVariants ?? [])?.map(v => ({ ...v, _disable: false }))
            return { ...p, productVariants: variants }
        })

        setShowAddProduct({ key: key, alreadyAdded: _alreadyAdded })
    }

    const totalProductVariant = mainProduct?.map(mp => mp?.productVariants)?.flat()?.length;
    return <div className="mt-4">
        <div className='row justify-content-between mt-4'>
            <div className="input-icon col-6">
                <input
                    type="text"
                    className="form-control"
                    placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                    style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                    onBlur={(e) => {
                        setSearch(e.target.value?.toLowerCase());
                    }}
                    onKeyDown={(e) => {
                        if (e.keyCode == 13) {
                            setSearch(e.target.value?.toLowerCase());
                        }
                    }}
                />
                <span>
                    <i className="flaticon2-search-1 icon-md ml-6"></i>
                </span>
            </div>
        </div>

        <table className="table table-borderless product-list table-vertical-center mt-3">
            <thead
                style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}
            >
                <tr className="font-size-lg">
                    <th style={{ fontSize: '14px' }} width="30%">
                        <div className='d-flex'>
                            <span>{formatMessage({ defaultMessage: 'Sản phẩm chính' })}</span>
                        </div>
                    </th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="30%">{formatMessage({ defaultMessage: 'Sản phẩm quà tặng' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="20%">{formatMessage({ defaultMessage: 'Số lượng quà tặng' })}</th>
                    <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                </tr>
            </thead>
            <tbody style={{ minHeight: "100px", position: "relative" }}>
                {!mainProduct_search?.length ?
                    <tr style={{ height: "100px" }}>
                        <span style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                            {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                        </span>
                    </tr> :
                    mainProduct_search.map((p, idx) => {
                        const variants = p?.productVariants ?? [];
                        return <>
                            {variants?.map((variant, _idx) => {
                                const imgAssets = get_sc_variant_asset(p, variant)
                                const key = sameGift ? "multiple2" : variant?.id;
                                let currentGifts = sameGift ? values['gifts']["multiple2"] : values['gifts'][key] ?? [];

                                return <tr key={_idx}>
                                    <td>
                                        <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                            <div style={{
                                                backgroundColor: '#F7F7FA',
                                                width: 68, height: 68,
                                                borderRadius: 8,
                                                overflow: 'hidden',
                                                minWidth: 68
                                            }} className='mr-6' >
                                                {
                                                    !!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.sme_url} />
                                                }
                                            </div>
                                            <div className='w-100'>
                                                <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                {variant?.name != p?.name && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                            </div>
                                        </div>
                                    </td>
                                    {!!sameGift ?
                                        (_idx == 0 && idx == 0 &&
                                            <>
                                                <td style={{ borderRight: "none", borderLeft: "none" }} colSpan={3} rowSpan={totalProductVariant}>
                                                    {!currentGifts?.length
                                                        ? (!search ? <span
                                                            className='text-primary'
                                                            style={{ cursor: "pointer" }}
                                                            onClick={() => {
                                                                if (!!!values['isEditButDisable'])
                                                                    onOpenModalSelectGift(key)
                                                            }}>
                                                            {formatMessage({ defaultMessage: "Chọn sản phẩm quà tặng" })}
                                                        </span> : <span>
                                                            {formatMessage({ defaultMessage: "Không tìm thấy quà tặng" })}
                                                        </span>)
                                                        : <div>
                                                            {
                                                                currentGifts?.map(gp => {
                                                                    const gv = gp?.sme_catalog_product_variants ?? [];
                                                                    return <>
                                                                        {gv?.map((v, i) => {
                                                                            return <GiftItem gift={v} key={i} gp={gp} onChangeMinBuy={onChangeMinBuy} index={i} errors={errors} />
                                                                        })}
                                                                    </>
                                                                })
                                                            }
                                                        </div>
                                                    }
                                                </td>
                                                <td className='text-center' style={{ borderLeft: "none" }} rowSpan={totalProductVariant}>
                                                    {!!currentGifts?.length && <span
                                                        className='text-primary'
                                                        style={{ cursor: "pointer" }}
                                                        onClick={() => {
                                                            if (!!!values['isEditButDisable'])
                                                                onOpenModalSelectGift(key)
                                                        }}>
                                                        Sửa
                                                    </span>}
                                                </td>
                                            </>
                                        ) : <>
                                            <td style={{ borderRight: "none", borderLeft: "none" }} colSpan={3}>
                                                {!currentGifts?.length
                                                    ? <span
                                                        className='text-primary'
                                                        style={{ cursor: "pointer" }}
                                                        onClick={() => {
                                                            if (!!!values['isEditButDisable'])
                                                                onOpenModalSelectGift(key)
                                                        }}>
                                                        Chọn sản phẩm quà tặng
                                                    </span>
                                                    : <div>
                                                        {
                                                            currentGifts?.map(gp => {
                                                                const gv = gp?.sme_catalog_product_variants ?? [];
                                                                return <>
                                                                    {gv?.map((v, i) => {
                                                                        return <GiftItem gift={v} key={i} gp={gp} onChangeMinBuy={onChangeMinBuy} index={i} errors={errors} product={variant} />
                                                                    })}
                                                                </>
                                                            })
                                                        }
                                                    </div>
                                                }
                                            </td>
                                            <td className='text-center' style={{ borderLeft: "none" }} >
                                                {!!currentGifts?.length && <span
                                                    className='text-primary'
                                                    style={{ cursor: "pointer" }}
                                                    onClick={() => {
                                                        if (!!!values['isEditButDisable'])
                                                            onOpenModalSelectGift(key)
                                                    }}>
                                                    Sửa
                                                </span>}
                                            </td>
                                        </>}
                                </tr>
                            })
                            }
                        </>
                    })}
            </tbody>
        </table>

        {showAddProduct && <AddSmeProductsModal
            show={showAddProduct}
            dataStore={dataStore}
            onHide={() => setShowAddProduct(null)}
            alreadyAdded={showAddProduct?.alreadyAdded}
            onAddVariants={products => {
                const _products = products?.map(p => {
                    const productAdded = showAddProduct?.alreadyAdded.find(_ => _?.id == p?.id)
                    const vrs = p?.sme_catalog_product_variants?.map(v => {
                        const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                        return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
                    })
                    return { ...p, sme_catalog_product_variants: vrs }
                })
                const gf = values['gifts']
                setFieldValue("__changed__", true)
                setFieldValue("gifts", { ...gf, [showAddProduct?.key]: _products })
            }}
        />}
    </div>
}

const GiftItem = ({ gift, gp, onChangeMinBuy, errors, product }) => {
    const ia = gift?.sme_catalog_product_variant_assets[0]
    const { values } = useFormikContext()
    return <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 2fr", marginBottom: "16px" }}>
        <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
            <div style={{
                backgroundColor: '#F7F7FA',
                width: 68, height: 68,
                borderRadius: 8,
                overflow: 'hidden',
                minWidth: 68
            }} className='mr-6' >
                {
                    !!ia && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={ia?.asset_url} />
                }
            </div>
            <div className='w-100'>
                <InfoProduct name={gp?.name} sku={gift?.sku} productOrder />
                {!!gift?.attributes?.length && <div className='font-weight-normal text-secondary-custom' >{gift?.name?.replaceAll(' + ', ' - ')}</div>}
            </div>
        </div>

        <div style={{ textAlign: 'center' }}>
            {countStockAvailable(gift?.inventories) // có sẵn
            }
        </div>

        <div>
            <div className='d-flex' style={{ borderRadius: 6, border: "1px solid #e5e5ea", width: "fit-content", margin: "0 auto", height: "40px" }}>
                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                    onClick={() => {
                        onChangeMinBuy(gift, gift.minBuy - 1, product)
                    }}>-</div>
                <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                    value={gift?.minBuy}
                    disabled={!!values['isEditButDisable']}
                    onChange={(e) => {
                        onChangeMinBuy(gift, +e.currentTarget.value, product)
                    }} />
                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                    onClick={() => {
                        onChangeMinBuy(gift, gift.minBuy + 1, product)
                    }}>+</div>
            </div>
            <div className='text-primary text-center'>{errors['multiple2-' + (!!product ? (product?.id + "-") : "") + gift?.id] ?? ''}</div>
        </div>

    </div>
}
export default TableDataMultiple