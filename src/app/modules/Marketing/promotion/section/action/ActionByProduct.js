import { useFormikContext } from 'formik';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import HoverImage from '../../../../../../components/HoverImage';
import InfoProduct from '../../../../../../components/InfoProduct';
import { formatNumberToCurrency } from '../../../../../../utils';
import AddSmeProductsModal from '../../../../Order/order-gift-giving-rules-create/component/AddSmeProductsModal';
import { ModalConformAction } from '../../../../Order/order-gift-giving-rules-create/component/Modals';
import { usePromotionScript } from '../../PromotionScript';
import { TYPE_AMOUNT, TYPE_PERCENTAGE, countStockAvailable, get_sme_variant_price } from '../../promotion-helper';
import { PROMOTION_SCRIPT, action_items, added_amount, added_percent, get_action_item_key_discount } from '../../promotion-script';
import NumberFormat from 'react-number-format';

const add_on_right = {
    [TYPE_PERCENTAGE]: "%",
    [TYPE_AMOUNT]: "đ"
}

const ActionByProduct = ({ dataStore }) => {
    const { formatMessage } = useIntl();
    const { scripts } = usePromotionScript();
    const { values, setFieldValue, errors } = useFormikContext()
    const [search, setSearch] = useState('');
    const [showAddProduct, setShowAddProduct] = useState(false);
    // const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const [discountAmount, setDiscountAmount] = useState(0)
    const [discountPercent, setDiscountPercent] = useState(0)
    const [ids, setIds] = useState([])

    const [products, alreadyAdded, _variants] = useMemo(() => {
        const _products = values[action_items] || []
        const _alreadyAdded = _products?.map(p => {
            const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: false }))
            return { ...p, sme_catalog_product_variants: variants }
        })
        const __ = _products?.map(p => p?.sme_catalog_product_variants)?.flat()
        return [_products, _alreadyAdded, __];
    }, [values[action_items]])
    const isSelectAll = _variants.length > 0 && _variants?.length == ids.length

    const product_search = useMemo(() => {
        return products?.filter(p => {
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
    }, [products, search])

    const onDeleteItems = (variantIds = []) => {
        if (!!variantIds?.length && !!!scripts.isEditButDisable) {
            const _products = products?.map(_p => {
                const list_variants = _p?.sme_catalog_product_variants?.filter(_v => !variantIds?.includes(_v?.id))
                if (!!list_variants?.length)
                    return { ..._p, sme_catalog_product_variants: list_variants } // xoá hàng hoá
                else return null; // xoá hết hàng hoá rồi thì xoá cả sản phẩm luôn
            })?.filter(_ => !!_)
            setFieldValue(action_items, _products)
        }
    }
    const isTypeAmount = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_AMOUNT
    const isTypePercent = values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE

    const onApplyAll = () => {
        products?.forEach(p => {
            const variants = p?.sme_catalog_product_variants ?? [];
            variants.forEach(variant => {
                const variant_price = get_sme_variant_price(variant)
                if (isTypeAmount) {
                    let __ = discountAmount;//variant_price > discountAmount ? discountAmount : variant_price
                    variant[added_amount] = __;
                    variant[added_percent] = variant_price > 0 ? (__ > variant_price ? 100 : Math.floor(__ / variant_price * 100)) : 0;
                }
                if (isTypePercent) {
                    let __ = discountPercent > 100 ? 100 : discountPercent;
                    variant[added_amount] = Math.floor(__ / 100 * variant_price);
                    variant[added_percent] = __;
                }
            })
        })
        setFieldValue("__changed__", true);
        setFieldValue(action_items, [...products])
    }

    const onChangeDiscount = (variant, amount, percent) => {
        variant[added_amount] = amount;
        variant[added_percent] = percent;
        console.log("xxxxx");
        setFieldValue("__changed__", true);
        setFieldValue(action_items, [...products])// đang xử lý theo tham chiếu nên viết như này vẫn đũng
    }

    return (
        <div>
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
                    <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                </div>
                <div className='col-6 d-flex justify-content-end'>
                    <button
                        className="btn btn-primary btn-elevate"
                        disabled={scripts.isEditButDisable}
                        onClick={(e) => {
                            e.preventDefault();
                            if (!scripts.isEditButDisable)
                                setShowAddProduct(true)
                        }}
                    >
                        {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                    </button>
                </div>
            </div>

            <div className='d-flex  mt-3 justify-content-between'>
                <div className='d-flex align-items-center'>
                    <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                        {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                    </div>
                    <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!scripts.isEditButDisable} onClick={() => {
                        // if (!!scripts.isEdit) {
                        //     setShowModalConfirm({ action: 'delete_reward_item', ids: ids, isAll: true })
                        //     return
                        // }
                        setIds([])
                        onDeleteItems(ids)
                    }}>
                        {formatMessage({ defaultMessage: "Xoá hàng loạt" })}
                    </button>
                </div>
                <div className='d-flex align-items-center'>
                    <span style={{ flex: "none" }}> {formatMessage({ defaultMessage: "Giảm giá" })}</span>
                    <div className="input-group ml-2">
                        <NumberFormat
                            className={"form-control"}
                            thousandSeparator
                            style={{ background: '#F7F7FA', border: 'none', textAlign: "right" }}
                            decimalScale={0}
                            allowNegative={false}
                            value={isTypeAmount ? discountAmount : discountPercent}
                            onBlur={(e) => {
                                let _v = Number(e?.target?.value?.replaceAll(',', '') || 0)
                                if (isTypePercent) {
                                    if (_v > 100)
                                        _v = 100;
                                    setDiscountPercent(_v)
                                } else {
                                    setDiscountAmount(_v)
                                }
                            }}
                            disabled={scripts.isEditButDisable}
                        />
                        <div className="input-group-append" style={{ background: '#F7F7FA', border: 'none', borderTopRightRadius: 6, borderBottomRightRadius: 6 }}>
                            <span className="input-group-text pr-3 pl-1" style={{ background: '#F7F7FA', border: 'none' }}>{add_on_right?.[values[PROMOTION_SCRIPT.act_discount_type]]}</span>
                        </div>
                    </div>
                    <button className='btn border-primary text-primary ml-4'
                        style={{ "flex": "none" }}
                        disabled={scripts.isEditButDisable}
                        onClick={() => {
                            if (!scripts.isEditButDisable) onApplyAll()
                        }}
                    >
                        {formatMessage({ defaultMessage: "ÁP DỤNG CHO TẤT CẢ" })}
                    </button>
                </div>
            </div>

            <table className="table table-borderless product-list table-vertical-center mt-3">
                <thead style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}>
                    <tr className="font-size-lg">
                        <th style={{ fontSize: '14px' }} width="45%">
                            <div className='d-flex'>
                                <Checkbox
                                    size='checkbox-md'
                                    inputProps={{ 'aria-label': 'checkbox', }}
                                    disabled={!!scripts.isEditButDisable}
                                    isSelected={isSelectAll}
                                    onChange={(e) => {
                                        if (isSelectAll) {
                                            setIds([])
                                        } else {
                                            setIds(products?.map(p => p?.sme_catalog_product_variants)?.flat()?.map(v => v?.id))
                                        }
                                    }}
                                />
                                <span>{formatMessage({ defaultMessage: 'Tên hàng hoá' })}</span>
                            </div>
                        </th>
                        <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giá bán' })}</th>
                        <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giảm giá' })}</th>
                        <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                        <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                    </tr>
                </thead>

                <tbody style={{ minHeight: "100px", position: "relative" }}>
                    {!product_search?.length ?
                        <tr style={{ height: "100px" }}>
                            <td style={{ lineHeight: "100px", textAlign: "center" }} colSpan={5}>
                                {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                            </td>
                        </tr> :
                        product_search.map((p, idx) => {
                            const variants = p?.sme_catalog_product_variants ?? [];
                            return <>
                                {variants?.map((variant, _idx) => {
                                    const imgAssets = variant?.sme_catalog_product_variant_assets[0]
                                    const variant_price = get_sme_variant_price(variant)
                                    return <tr key={_idx}>
                                        <td>
                                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                <Checkbox
                                                    size='checkbox-md'
                                                    inputProps={{ 'aria-label': 'checkbox', }}
                                                    isSelected={ids.includes(variant?.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setIds([...ids, variant?.id])
                                                        }
                                                        else {
                                                            setIds(ids?.filter(i => i != variant?.id))
                                                        }
                                                    }}
                                                    disabled={!!scripts.isEditButDisable}
                                                />
                                                <div style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 68, height: 68,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 68
                                                }} className='mr-6' >
                                                    {!!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.asset_url} />}
                                                </div>
                                                <div className='w-100'>
                                                    <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                    {!!variant?.attributes?.length && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <p className='m-0 text-center'><b>{typeof variant.price == 'number' ? formatNumberToCurrency(variant_price) + ' đ' : '--'}</b></p>
                                        </td>
                                        <td>
                                            <div className="input-group ml-2">
                                                {isTypePercent && <>
                                                    <NumberFormat
                                                        className={"form-control"}
                                                        thousandSeparator
                                                        style={{ background: '#F7F7FA', border: 'none', textAlign: "right" }}
                                                        decimalScale={0}
                                                        allowNegative={false}
                                                        value={variant?.[added_percent]}
                                                        disabled={scripts.isEditButDisable}
                                                        onBlur={(e) => {
                                                            let _v = Number(e?.target?.value?.replaceAll(',', '') || 0)
                                                            if (_v > 100) {
                                                                _v = 100;
                                                            }
                                                            const amount = Math.floor(variant_price * _v / 100)
                                                            onChangeDiscount(variant, amount, _v)
                                                        }}
                                                    />
                                                    <div className="input-group-append" style={{ background: '#F7F7FA', border: 'none', borderTopRightRadius: 6, borderBottomRightRadius: 6 }}>
                                                        <span className="input-group-text pr-3 pl-1" style={{ background: '#F7F7FA', border: 'none' }}>%</span>
                                                    </div>
                                                </>}
                                                {isTypeAmount && <>
                                                    <NumberFormat
                                                        className={"form-control"}
                                                        thousandSeparator
                                                        style={{ background: '#F7F7FA', border: 'none', textAlign: "right" }}
                                                        decimalScale={0}
                                                        allowNegative={false}
                                                        value={variant?.[added_amount]}
                                                        disabled={scripts.isEditButDisable}
                                                        onBlur={(e) => {
                                                            let _v = Number(e?.target?.value?.replaceAll(',', '') || 0)
                                                            // if (_v > variant_price) {
                                                            //     _v = variant_price;
                                                            // }
                                                            // if (_v == variant?.[added_amount]) return // nếu không thay đổi gì thì không làm gì ...
                                                            let percent = 0
                                                            if (variant_price > 0) {
                                                                percent = Math.floor(_v / variant_price * 100);
                                                            }
                                                            onChangeDiscount(variant, _v, percent)
                                                        }}
                                                    />
                                                    <div className="input-group-append" style={{ background: '#F7F7FA', border: 'none', borderTopRightRadius: 6, borderBottomRightRadius: 6 }}>
                                                        <span className="input-group-text pr-3 pl-1" style={{ background: '#F7F7FA', border: 'none' }}>đ</span>
                                                    </div>
                                                </>}
                                            </div>
                                            <div className='text-primary text-center' style={{ fontSize: 12 }}>{errors[get_action_item_key_discount(variant)]}</div>
                                        </td>
                                        <td className='text-center'>
                                            {countStockAvailable(variant?.inventories)}
                                        </td>
                                        <td className='text-center'>
                                            <button style={{ backgroundColor: 'transparent' }}
                                                disabled={!!scripts.isEditButDisable}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    // if (!!scripts.isEdit) {
                                                    //     setShowModalConfirm({ action: 'delete_reward_item', ids: [variant?.id], isAll: false })
                                                    //     return;
                                                    // }
                                                    onDeleteItems([variant?.id])
                                                }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                })}
                            </>
                        })}
                </tbody>
            </table>

            {showAddProduct && <AddSmeProductsModal
                show={showAddProduct}
                dataStore={dataStore}
                onHide={() => setShowAddProduct(false)}
                alreadyAdded={alreadyAdded}
                onAddVariants={_products => {
                    const __ = _products?.map(p => {
                        const productAdded = alreadyAdded.find(_ => _?.id == p?.id)
                        const vrs = p?.sme_catalog_product_variants?.map(v => {
                            const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                            return { ...v, ...(!!added ? { [added_amount]: added?.[added_amount], [added_percent]: added?.[added_percent] } : { [added_amount]: 0, [added_percent]: 0 }) }
                        })
                        return { ...p, sme_catalog_product_variants: vrs }
                    })
                    setFieldValue("__changed__", true)
                    setFieldValue(action_items, __)
                }}
            />}
            {/* {showModalConfirmDeleteCondItem && <ModalConformAction action={showModalConfirmDeleteCondItem} onHide={(e) => {
                if (e) {
                    if (!!showModalConfirmDeleteCondItem?.isAll)
                        setIds([])
                    onDeleteItems(showModalConfirmDeleteCondItem?.ids)
                }
                setShowModalConfirm(null)
            }} />} */}
        </div>
    )
}

export default ActionByProduct