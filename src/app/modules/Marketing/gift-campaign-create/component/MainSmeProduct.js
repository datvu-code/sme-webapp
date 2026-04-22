import { useFormikContext } from "formik"
import React, { useMemo, useState } from "react"
import { useIntl } from "react-intl"
import { Checkbox } from "../../../../../_metronic/_partials/controls"
import HoverImage from "../../../../../components/HoverImage"
import InfoProduct from "../../../../../components/InfoProduct"
import { formatNumberToCurrency } from "../../../../../utils"
import { countStockAvailable } from "../helper"
import AddSmeProductsModal from "../modal/AddSmeProductsModal"
import { ModalConformAction } from "../modal/Modals"
import { SCRIPT_GIFT_CAMPAIGN } from "../scripts"
import { useGiftCampaignScript } from "../GiftCampaignScript"

const MainSmeProduct = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [ids, setIds] = useState([])
    const [search, setSearch] = useState('');
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const products = values[SCRIPT_GIFT_CAMPAIGN.products] ?? [];// data từ api sme_catalog_product

    const { scripts } = useGiftCampaignScript()

    const [script_check_product] = useMemo(() => {
        return [scripts[SCRIPT_GIFT_CAMPAIGN.check_product]]
    }, [scripts])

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

    const alreadyAdded = products?.map(p => {
        // console.log(p, "----------");
        const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: true }))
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
            setFieldValue("products", _products)
            
            // Xóa quà tặng liên quan đến các variant đã xóa
            const gifts = values[SCRIPT_GIFT_CAMPAIGN.gifts] || {};
            const sameGift = values[SCRIPT_GIFT_CAMPAIGN.check_1]?.includes(1);
            const updatedGifts = { ...gifts };
            
            if (sameGift) {
                // Nếu tặng quà giống nhau, kiểm tra xem còn variant nào không
                const remainingVariants = _products?.flatMap(p => p?.sme_catalog_product_variants || []) || [];
                if (remainingVariants.length === 0) {
                    // Xóa hết sản phẩm chính thì xóa luôn quà tặng
                    delete updatedGifts['multiple2'];
                }
            } else {
                // Xóa quà tặng theo từng variant
                variantIds.forEach(variantId => {
                    delete updatedGifts[variantId];
                });
            }
            
            setFieldValue(SCRIPT_GIFT_CAMPAIGN.gifts, updatedGifts);
        }
    }

    const onChangeMinBuy = (variant, value) => {
        if (value > 0 && !values['isEditButDisable']) {
            setFieldValue("__changed__", true)
            variant.minBuy = value;
            setFieldValue("products", [...products]) // đang xử lý theo tham chiếu nên viết như này vẫn đũng
        }
    }

    const onAddProducts = (products) => {
        const _products = products?.map(p => {
            const productAdded = alreadyAdded.find(_ => _?.id == p?.id)
            const vrs = p?.sme_catalog_product_variants?.map(v => {
                const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
            })
            return { ...p, sme_catalog_product_variants: vrs }
        })
        setFieldValue("__changed__", true)
        setFieldValue("products", _products)
    }

    return <div className="mt-4">
        {
            (!!values['check_product'] || !script_check_product.disable) &&
            <>
                <div className='row justify-content-between'>
                    <div
                        className="input-icon col-6"
                    >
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
                            onClick={(e) => {
                                e.preventDefault();
                                setShowAddProduct(true)
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_product.disable}
                        >
                            {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                        </button>
                    </div>
                </div>

                <div className='d-flex align-items-center mt-3'>
                    <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                        {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                    </div>
                    <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!values['isEditButDisable'] || script_check_product.disable} onClick={() => {
                        if (!!values['isEdit']) {
                            setShowModalConfirm({ action: 'delete_cond_item', ids: ids, isAll: true })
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
                        style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderLeft: '1px solid #d9d9d9' }}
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
                                        disabled={!!values['isEditButDisable'] || script_check_product.disable}
                                    />
                                    <span>{formatMessage({ defaultMessage: 'Thông tin hàng hoá' })}</span>
                                </div>
                            </th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giá niêm yết' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="25%">{formatMessage({ defaultMessage: 'Số lượng mua tối thiểu' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                        </tr>
                    </thead>
                    <tbody style={{ minHeight: "100px", position: "relative" }}>
                        {!product_search?.length ? <tr style={{ height: "135px" }}>
                            <td style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                                {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                            </td>
                        </tr> : product_search.map((p, idx) => {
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
                                                        isSelected={ids.includes(variant?.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setIds([...ids, variant?.id])
                                                            }
                                                            else {
                                                                setIds(ids?.filter(i => i != variant?.id))
                                                            }
                                                        }}
                                                        disabled={!!values['isEditButDisable'] || script_check_product.disable}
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
                                                            if (!values['isEditButDisable'] && !script_check_product.disable) {
                                                                onChangeMinBuy(variant, variant.minBuy - 1)
                                                            }
                                                        }}>-</div>
                                                    <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                                                        value={variant?.minBuy}
                                                        disabled={!!values['isEditButDisable'] || script_check_product.disable}
                                                        onChange={(e) => {
                                                            onChangeMinBuy(variant, +e.currentTarget.value)
                                                        }} />
                                                    <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                        onClick={() => {
                                                            if (!values['isEditButDisable'] && !script_check_product.disable) {
                                                                onChangeMinBuy(variant, variant.minBuy + 1)
                                                            }
                                                        }}>+</div>
                                                </div>
                                                <div className='text-primary text-center'>{errors['product-' + variant?.id]}</div>
                                            </td>
                                            <td className='text-center'>
                                                <button style={{ backgroundColor: 'transparent' }}
                                                    disabled={!!values['isEditButDisable'] || script_check_product.disable}
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        if (!!values['isEdit']) {
                                                            setShowModalConfirm({ action: 'delete_cond_item', ids: [variant?.id], isAll: false })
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
                    dataStore={dataStore}
                    show={showAddProduct}
                    onHide={() => setShowAddProduct(false)}
                    alreadyAdded={alreadyAdded}
                    onAddVariants={products => {
                        onAddProducts(products)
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
            </>
        }
    </div>
}

export default MainSmeProduct