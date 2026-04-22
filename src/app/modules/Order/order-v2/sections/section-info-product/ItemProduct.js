import React, { useState } from 'react'
import { Link } from "react-router-dom"
import InfoProduct from "../../../../../../components/InfoProduct"
import ModalCombo from '../../../../Products/products-list/dialog/ModalCombo'
import { GiftIcon, TicketIcon } from '../../Icon'
import { getScVariantAsset, getScVariantName } from "../../helpers"
import { useIntl } from 'react-intl'
import { formatNumberToCurrency } from '../../../../../../utils'
import { useOrderScript } from '../../OrderV2Script'
import ModalComboView from '../../../../Products/products-list/dialog/ModalComboView'
import { useFormikContext } from 'formik'
import { ORDER_V2_KEYS } from '../../scripts'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'

const ItemProduct = ({ variant, is_gift = false, isParent = false, showImage = true, applyItem, orderItemId, id }) => {
    const [dataCombo, setDataCombo] = useState(null)
    const { scripts } = useOrderScript()
    const isView = scripts?.is_view
    const { formatMessage } = useIntl()
    const { values } = useFormikContext()
    const smeWarehouseOrder = values[ORDER_V2_KEYS.sme_warehouse_step1]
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
                <div className='d-flex align-items-center'>
                    {!!isParent && !!is_gift &&
                        <span className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center py-1'
                            style={{ marginRight: '6px', borderRadius: '40px', backgroundColor: "#FF562933" }}>
                            <GiftIcon />
                        </span>}
                    {!!isParent && !!is_gift && !!variant?.gift_logic_source && (
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {variant?.gift_logic_source}
                                </Tooltip>
                            }
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="14"
                                height="14"
                                fill="currentColor"
                                className="ml-1 bi bi-info-circle"
                                viewBox="0 0 16 16"
                            >
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                            </svg>
                        </OverlayTrigger>
                    )}
                    {!!isParent && variant?.combo_items?.length > 0 && (
                        <span
                            className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center'
                            style={{ width: 'fit-content', border: "1px solid", borderRadius: "32px" }}
                            onClick={() => {
                                setDataCombo(
                                    is_gift
                                        ? variant?.combo_items
                                        : (isView ? variant?.combo_items_view : variant?.combo_items)
                                )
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
                    fontSize={13}
                />
                {!!variant?.attributes?.length > 0 && <p className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')} • {variant?.unit || '--'} </p>}
                <InfoProduct
                    sku={variant?.sku}
                    isSingle
                    fontSize={13}
                />
            </div>
        </div>
        {!!applyItem && <div className='text-primary d-flex align-items-center'><TicketIcon />&nbsp;{applyItem?.code}&nbsp;({formatMessage({ defaultMessage: "Giảm {d}đ" }, { d: formatNumberToCurrency(applyItem?.discount_price) })})</div>}
        {!!dataCombo && (
            isView 
                ? <ModalComboView 
                    onHide={() => { setDataCombo(null) }} 
                    dataCombo={dataCombo}
                    smeWarehouseOrder={smeWarehouseOrder}
                    variant={variant}
                    orderItemId={orderItemId}
                    id={id}
                /> 
                : <ModalCombo onHide={() => { setDataCombo(null) }} dataCombo={dataCombo} />
        )}
        
    </>
}

const ItemScProduct = ({ variant, applyItem }) => {
    const __assets = getScVariantAsset(variant)?.sme_url
    const _url = `/product-stores/edit/${variant?.product?.id}`
    const { formatMessage } = useIntl()

    console.log('🚀 ~ ItemScProduct ~ getScVariantName(variant):', getScVariantName(variant))
    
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
                <div className='d-flex align-items-center'>
                    {!!variant?.is_gift &&
                        <span className='text-primary cursor-pointer border-primary px-3 d-flex align-items-center py-1'
                            style={{ marginRight: '6px', borderRadius: '40px', backgroundColor: "#FF562933" }}>
                            <GiftIcon />
                        </span>}
                    {!!variant?.is_gift && !!variant?.gift_logic_source && (
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {variant?.gift_logic_source}
                                </Tooltip>
                            }
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="14"
                                height="14"
                                fill="currentColor"
                                className="ml-1 bi bi-info-circle"
                                viewBox="0 0 16 16"
                            >
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                            </svg>
                        </OverlayTrigger>
                    )}
                </div>
                <InfoProduct
                    name={variant?.product?.name}
                    productOrder={true}
                    url={() => {
                        window.open(_url, '_blank')
                    }}
                    fontSize={13}
                />
                <div className='font-weight-normal text-secondary-custom'>
                    {getScVariantName(variant) || variant?.product?.variant_name || variant?.name}
                </div>
                <InfoProduct
                    sku={variant?.product?.sku || variant?.sku}
                    isSingle
                    fontSize={13}
                />
            </div>
        </div>
        {!!applyItem && <div className='text-primary d-flex align-items-center'><TicketIcon />&nbsp;{applyItem?.code}&nbsp;({formatMessage({ defaultMessage: "Giảm {d}đ" }, { d: formatNumberToCurrency(applyItem?.discount_price) })})</div>}
    </>
}

export { ItemProduct, ItemScProduct }
