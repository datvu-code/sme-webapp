import React, { useState } from 'react'
import { Link } from "react-router-dom"
import InfoProduct from "../../../../../../components/InfoProduct"
import ModalCombo from '../../../../Products/products-list/dialog/ModalCombo'
import { getScVariantAsset, getScVariantName } from '../../../order-v2/helpers'
import { GiftIcon } from '../../../order-v2/Icon'
import { useIntl } from 'react-intl'

const ItemProduct = ({ variant, is_gift = false, isParent = false, showImage = true }) => {
    const [dataCombo, setDataCombo] = useState(null)
    const { formatMessage } = useIntl()
    let imgAssets = null;
    if (variant?.sme_catalog_product_variant_assets?.[0]?.asset_url) {
        imgAssets = variant?.sme_catalog_product_variant_assets[0]
    }

    let url = "";
    if (variant?.is_combo) {
        url = `/products/edit-combo/${variant?.sme_catalog_product?.id}`;
    } else if (variant?.attributes?.length > 0) {
        url = `/products/stocks/detail/${variant?.id}`;
    } else {
        url = `/products/edit/${variant?.sme_catalog_product?.id}`;
    }
    if (!variant)
        return <div className='text-primary'> {formatMessage({ defaultMessage: 'Chưa liên kết' })}</div>
    return <>
        <div className="d-flex">
            {!!showImage && <Link to={url} target="_blank">
                <div style={{
                    backgroundColor: '#F7F7FA',
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    overflow: 'hidden',
                    minWidth: 60
                }} className='mr-4' >
                    {
                        !!imgAssets && <img src={imgAssets?.asset_url}
                            style={{ width: 60, height: 60, objectFit: 'contain' }} />
                    }
                </div>
            </Link>}
            <div className='d-flex flex-column' style={{ gap: "4px" }}>
                <div className='d-flex'>
                    {!!isParent && !!is_gift &&
                        <span className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center py-1'
                            style={{ marginRight: '6px', borderRadius: '40px', backgroundColor: "#FF562933" }}>
                            <GiftIcon />
                        </span>}
                    {!!isParent && variant?.combo_items?.length > 0 && (
                        <span
                            className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center'
                            style={{ width: 'fit-content', border: "1px solid", borderRadius: "32px" }}
                            onClick={() => {
                                setDataCombo(variant?.combo_items)
                            }}
                        >
                            Combo
                        </span>
                    )}
                </div>
                <InfoProduct
                    name={variant?.sme_catalog_product?.name}
                    productOrder={true}
                    url={() => window.open(url, "_blank")}
                />
                {!!variant?.attributes?.length > 0 && <p className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')} • {variant?.unit || '--'} </p>}
                <InfoProduct
                    sku={variant?.sku}
                    isSingle
                />
            </div>
        </div>
        {!!dataCombo && <ModalCombo onHide={() => { setDataCombo(null) }} dataCombo={dataCombo} />}
    </>
}

const ItemScProduct = ({ variant }) => {
    const __assets = getScVariantAsset(variant)?.sme_url
    const _url = `/product-stores/edit/${variant?.product?.id}`

    return <>
        <div className="d-flex">
            <Link to={_url} target="_blank">
                <div style={{
                    backgroundColor: '#F7F7FA',
                    width: 60, height: 60,
                    borderRadius: 8,
                    overflow: 'hidden',
                    minWidth: 60
                }} className='mr-4' >
                    {!!__assets && <img src={__assets} style={{ width: 60, height: 60, objectFit: 'contain' }} />}
                </div>
            </Link>
            <div className='d-flex flex-column' style={{ gap: "4px" }}>
                <div />
                <InfoProduct
                    name={variant?.product?.name}
                    productOrder={true}
                    url={() => {
                        window.open(_url, '_blank')
                    }}
                />
                <div className='font-weight-normal text-secondary-custom'>
                    {getScVariantName(variant)}
                </div>
                <InfoProduct
                    sku={variant?.sku}
                    isSingle
                />
            </div>
        </div>
    </>
}

export { ItemProduct, ItemScProduct }
