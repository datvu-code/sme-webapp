import React, { useMemo } from 'react';
import { useFormikContext } from 'formik';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import HoverImage from '../../../../../components/HoverImage';
import InfoProduct from '../../../../../components/InfoProduct';
import { formatNumberToCurrency } from '../../../../../utils';
import AddSmeProductsModal from '../modal/AddSmeProductsModal';
import { useState } from 'react';
import { countStockAvailable, get_sc_variant_asset } from '../helper';
import { ModalConformAction } from '../modal/Modals';
import { TYPE_SC, TYPE_SME } from '../constant';
import { useToasts } from 'react-toast-notifications';
import { SCRIPT_GIFT_CAMPAIGN } from '../scripts';
import { useGiftCampaignScript } from '../GiftCampaignScript';
import AddScProductsModal from '../modal/AddScProductsModal';

const TableDataFixed = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const { setFieldValue, values, errors } = useFormikContext()
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const [ids, setIds] = useState([])
    const [search, setSearch] = useState('');

    const { scripts } = useGiftCampaignScript()

    const [script_gifts] = useMemo(() => {
        return [scripts[SCRIPT_GIFT_CAMPAIGN.gifts]]
    }, [scripts])

    const products = values?.gifts?.fixed ?? [];// data từ api sme_catalog_product hoặc sc_product

    // Xác định loại sản phẩm đang hiển thị
    const isScProduct = products.length > 0 && products[0]?.productVariants;

    const product_search = products?.filter(p => {
        if (!search) return true;

        // Xử lý cho cả SME và SC products
        const variants = isScProduct ?
            (p?.productVariants ?? []) :
            (p?.sme_catalog_product_variants ?? []);

        const filteredVariants = variants?.filter(variant => {
            if (!search) return true;
            return !(!!search &&
                !p?.name?.toLowerCase()?.includes(search) &&
                !variant?.name?.toLowerCase()?.includes(search) &&
                !variant?.sku?.toLowerCase()?.includes(search))
        });
        return filteredVariants?.length > 0
    })

    const _variants = isScProduct ?
        products?.map(p => p?.productVariants)?.flat() :
        products?.map(p => p?.sme_catalog_product_variants)?.flat();

    const isSelectAll = _variants.length > 0 && _variants?.length == ids.length

    const alreadyAddedSme = products?.map(p => {
        const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: false }))
        return { ...p, sme_catalog_product_variants: variants }
    })

    const alreadyAddedSc = products?.map(p => {
        const variants = (p?.productVariants ?? [])?.map(v => ({ ...v, _disable: true }))
        return { ...p, productVariants: variants }
    })

    const onDeleteItems = (variantIds = []) => {
        if (!!variantIds?.length && !!!values['isEditButDisable'] && !script_gifts.disable) {
            const _products = products?.map(_p => {
                if (isScProduct) {
                    // Xử lý xoá cho SC products
                    const list_variants = _p?.productVariants?.filter(_v => !variantIds?.includes(_v?.id))
                    if (!!list_variants?.length)
                        return { ..._p, productVariants: list_variants }
                    else return null;
                } else {
                    // Xử lý xoá cho SME products
                    const list_variants = _p?.sme_catalog_product_variants?.filter(_v => !variantIds?.includes(_v?.id))
                    if (!!list_variants?.length)
                        return { ..._p, sme_catalog_product_variants: list_variants }
                    else return null;
                }
            })?.filter(_ => !!_)
            setFieldValue("gifts", { fixed: _products })
        }
    }

    const onChangeMinBuy = (variant, value) => {
        if (value > 0 && !values['isEditButDisable'] && !script_gifts.disable) {
            variant.minBuy = value;
            setFieldValue("__changed__", true)
            setFieldValue("gifts", { fixed: [...products] })
        }
    }

    // Hàm render variants cho SC products (giống MainScProduct)
    const renderScVariants = (p, variant, _idx) => {
        const imgAssets = get_sc_variant_asset(p, variant)
        return (
            <tr key={_idx}>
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
                            disabled={!!values['isEditButDisable'] || script_gifts.disable}
                        />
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
                <td>
                    <p className='m-0 text-center'><b>{typeof variant.price == 'number' ? formatNumberToCurrency(variant.price) + ' đ' : '--'}</b></p>
                </td>
                <td className='text-center'>
                    {variant?.sellable_stock || 0}
                </td>
                <td>
                    <div className='d-flex' style={{ borderRadius: 6, border: "1px solid #e5e5ea", width: "fit-content", margin: "0 auto", height: "40px" }}>
                        <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                            onClick={() => {
                                onChangeMinBuy(variant, variant.minBuy - 1)
                            }}>-</div>
                        <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                            value={variant?.minBuy}
                            disabled={!!values['isEditButDisable'] || script_gifts.disable}
                            onChange={(e) => {
                                onChangeMinBuy(variant, +e.currentTarget.value)
                            }} />
                        <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                            onClick={() => {
                                onChangeMinBuy(variant, variant.minBuy + 1)
                            }}>+</div>
                    </div>
                    <div className='text-primary text-center'>{errors['fixed-' + variant?.id]}</div>
                </td>
                <td className='text-center'>
                    <button style={{ backgroundColor: 'transparent' }}
                        disabled={!!values['isEditButDisable'] || script_gifts.disable}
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
        )
    }

    // Hàm render variants cho SME products
    const renderSmeVariants = (p, variant, _idx) => {
        const imgAssets = variant?.sme_catalog_product_variant_assets[0]
        return (
            <tr key={_idx}>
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
                            disabled={!!values['isEditButDisable'] || script_gifts.disable}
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
                            disabled={!!values['isEditButDisable'] || script_gifts.disable}
                            onChange={(e) => {
                                onChangeMinBuy(variant, +e.currentTarget.value)
                            }} />
                        <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                            onClick={() => {
                                onChangeMinBuy(variant, variant.minBuy + 1)
                            }}>+</div>
                    </div>
                    <div className='text-primary text-center'>{errors['fixed-' + variant?.id]}</div>
                </td>
                <td className='text-center'>
                    <button style={{ backgroundColor: 'transparent' }}
                        disabled={!!values['isEditButDisable'] || script_gifts.disable}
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
        )
    }

    return <div className="mt-4">
        <div className='row justify-content-between mt-4'>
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
                        if (values?.item_by_type == TYPE_SC && (!values?.store?.[0]?.value || !values?.check_store)) {
                            addToast(formatMessage({ defaultMessage: "Vui lòng chọn gian hàng trước" }), { appearance: "error" })
                            return;
                        }
                        setShowAddProduct(true)
                    }}
                    disabled={!!values['isEditButDisable'] || script_gifts.disable}
                >
                    {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                </button>
            </div>
        </div>

        <div className='d-flex align-items-center mt-3'>
            <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
            </div>
            <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!values['isEditButDisable'] || script_gifts.disable} onClick={() => {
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
                                disabled={!!values['isEditButDisable'] || script_gifts.disable}
                                isSelected={isSelectAll}
                                onChange={(e) => {
                                    if (isSelectAll) {
                                        setIds([])
                                    } else {
                                        setIds(_variants?.map(v => v?.id))
                                    }
                                }}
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
                    <tr style={{ height: "135px" }}>
                        <td style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                            {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                        </td>
                    </tr> :
                    product_search.map((p, idx) => {
                        const variants = isScProduct ?
                            (p?.productVariants ?? []) :
                            (p?.sme_catalog_product_variants ?? []);

                        return (
                            <React.Fragment key={idx}>
                                {variants?.map((variant, _idx) => {
                                    if (isScProduct) {
                                        return renderScVariants(p, variant, _idx);
                                    } else {
                                        return renderSmeVariants(p, variant, _idx);
                                    }
                                })}
                            </React.Fragment>
                        )
                    })}
            </tbody>
        </table>

        {showAddProduct && values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SME && <AddSmeProductsModal
            show={showAddProduct && !script_gifts.disable}
            dataStore={dataStore}
            onHide={() => setShowAddProduct(false)}
            alreadyAdded={alreadyAddedSme}
            onAddVariants={products => {
                const _products = products?.map(p => {
                    const productAdded = alreadyAddedSme.find(_ => _?.id == p?.id)
                    const vrs = p?.sme_catalog_product_variants?.map(v => {
                        const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                        return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
                    })
                    return { ...p, sme_catalog_product_variants: vrs }
                })
                setFieldValue("__changed__", true)
                setFieldValue("gifts", { fixed: _products })
            }}
        />}

        {showAddProduct && values[SCRIPT_GIFT_CAMPAIGN.item_by_type] == TYPE_SC && <AddScProductsModal
            show={showAddProduct && !script_gifts.disable}
            store_id={values?.store?.[0]?.value}
            onHide={() => setShowAddProduct(null)}
            alreadyAdded={alreadyAddedSc}
            onAddVariants={products => {
                const _products = products.map((p) => {
                    const productAdded = alreadyAddedSc.find((_) => _?.id == p?.id);
                    const vrs = p?.productVariants?.map((v) => {
                        const added = productAdded?.productVariants.find(
                            (_) => _?.id == v?.id
                        );
                        return { ...v, minBuy: added?.minBuy ?? 1 };
                    });
                    return { ...p, productVariants: [...vrs] };
                });
                setFieldValue("__changed__", true)
                setFieldValue("gifts", { fixed: _products })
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

export default TableDataFixed