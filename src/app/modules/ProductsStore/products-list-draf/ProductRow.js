/*
 * Created by duydatpham@gmail.com on 23/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import dayjs from 'dayjs'
import _ from 'lodash'
import React, { memo, useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'
import queryString from 'querystring';
import { Checkbox, DropdownWrapper } from '@/ui/common';
import StatusBadge from '@/ui/common/StatusBadge';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper'
import HoverImage from '../../../../components/HoverImage'
import InfoProduct from '../../../../components/InfoProduct'
import { formatNumberToCurrency } from '../../../../utils'
import { useProductsUIContext } from '../ProductsUIContext'
import { TYPE_COUNT } from '../ProductsUIHelpers'
import { useLocation } from 'react-router-dom';
import { RefButton } from '../../../../components/AISuggestion'
import { TYPE_DES, TYPE_TITLE } from '../../../../utils/functionAI'
import { CHANNEL_FACEBOOK } from '../../../../constants'

export default memo(({ product, op_connector_channels, sc_stores, onHide, setStoreDisconnect, onProductSyncUp, onShowProductVariantConnect, onShowProductConnect, onLinkVariant, onLink, onShowInventory }) => {
    const [isExpand, setIsExpand] = useState(false)
    const { ids, setIds } = useProductsUIContext();
    const { formatMessage } = useIntl()
    const [list_need_improve, set_list_need_improve] = useState(null)

    const productVariants = product.productVariants.filter(_vv => _vv?.status == 10)
    const user = useSelector((state) => state.auth.user);
    let variants = isExpand ? productVariants : productVariants.slice(0, 4)
    let canExpand = productVariants.length > 4
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    let _store = sc_stores.find(_st => _st.id == product.store_id)
    let _channel = op_connector_channels.find(_st => _st.code == product.connector_channel_code)

    const combinationVariant = (variant) => {
        if (hasAttribute) {
            let combinationVariant = [];

            let _sc_product_attributes_value = variant?.sc_product_attributes_value ? JSON.parse(variant?.sc_product_attributes_value) : []
            let _sc_product_variant_attr = product.productVariantAttributes

            let _variantAttributeValue = product.variantAttributeValues?.filter(_value => {
                return _sc_product_attributes_value.includes(_value.ref_index)
            })
            _variantAttributeValue.forEach(variant_attr_value => {
                _sc_product_variant_attr.forEach(variant_attr => {
                    if (variant_attr_value.sc_variant_attribute_id == variant_attr.id) {
                        combinationVariant.push(variant_attr_value.value)
                    }
                });
            });
            return combinationVariant.join(' - ')
        }
    }

    const renderAction = useMemo(() => {
        const actionOptions = [
            {
                label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                onClick: () => window.open(`/product-stores/edit/${product.id}`, '_blank'),
                authKeys: ['product_store_draft_detail'],
            },
            {
                label: formatMessage({ defaultMessage: 'Xoá sản phẩm' }),
                onClick: () => {
                    if (_store?.status != 1) {
                        setStoreDisconnect([_store.name]);
                        return;
                    }
                    onHide({ action_type: 1, list_product_id: [product.id] });
                },
                authKeys: ['product_store_list_draft_action'],
            },
            ...(!!product.ref_url && product.connector_channel_code != CHANNEL_FACEBOOK
                ? [{
                    label: formatMessage({ defaultMessage: 'Xem sản phẩm trên sàn' }),
                    onClick: () => window.open(product.ref_url, '_blank'),
                    authKeys: ['product_store_list_draft_view'],
                }]
                : []),
            {
                label: formatMessage({ defaultMessage: 'Đăng bán sản phẩm' }),
                onClick: () => onProductSyncUp({ list_product_id: [product.id] }),
                authKeys: ['product_store_list_draft_action'],
            },
        ];
        return (
            <DropdownWrapper
                toggle={formatMessage({ defaultMessage: 'Chọn' })}
                options={actionOptions}
                toggleProps={{ disabled: product?.status === 3 }}
                showChevron
            />
        );
    }, [product?.id, product?.status, product?.ref_url, product?.connector_channel_code, _store?.status, formatMessage, onHide, onProductSyncUp, setStoreDisconnect])

    let assetUrl = useMemo(() => {
        if (!product.productAssets) {
            return null;
        }
        try {

            let imgOrigin = (product.productAssets || []).find(_asset => _asset.type == 4)

            if (!!imgOrigin && !!imgOrigin.template_image_url) {
                return imgOrigin.sme_url || imgOrigin.ref_url
            }

            let _asset = _.minBy(product.productAssets?.filter(_asset => _asset.type == 1), 'position')
            if (!!_asset) {
                return _asset.sme_url || _asset.ref_url
            }
            return null
        } catch (error) {
            return null
        }
    }, [product.productAssets])

    const isSelected = ids.some(_id => _id.id == product.id)
    let hasAttribute = (variants.length == 1 && product.variantAttributeValues?.length > 0) || variants.length > 1;

    const infoVariant = (_variant, index = 0, hasAttribute = true) => {
        let _asset = null
        try {
            let _sc_product_attributes_value = JSON.parse(_variant.sc_product_attributes_value)
            let _variantAttributeValue = product.variantAttributeValues?.find(_value => {
                return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index)
            })
            if (!!_variantAttributeValue) {
                _asset = _variantAttributeValue.scVariantValueAssets[0]
            }
        } catch (error) {

        }
        return (
            <>
                <td style={{ verticalAlign: 'top', borderRight: 'none', fontSize: '13px' }} >
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 5 }}>
                        <div>
                            <InfoProduct
                                sku={_variant?.sku}
                            />
                            <AuthorizationWrapper keys={["product_store_connect_view"]}>
                                {hasAttribute && <p style={{ verticalAlign: 'top' }} className='font-weight-normal mb-2 text-secondary-custom fs-12'>{combinationVariant(_variant)}</p>}
                                {
                                    _variant?.sme_product_variant_id ? <div style={{ display: 'flex', alignItems: 'center' }} >
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            className="tw-cursor-pointer"
                                            onClick={e => {
                                                if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                                                    return
                                                }
                                                e.preventDefault();
                                                onShowProductVariantConnect(_variant?.sme_product_variant_id, _variant.id)
                                            }}
                                            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onShowProductVariantConnect(_variant?.sme_product_variant_id, _variant.id); } }}
                                        >
                                            <StatusBadge type="linked" label={formatMessage({ defaultMessage: 'Đã liên kết hàng hóa' })} />
                                        </span>
                                    </div> : <div style={{ display: 'flex', alignItems: 'center' }} >
                                        <StatusBadge type="unlinked" label={formatMessage({ defaultMessage: 'Chưa liên kết' })} />
                                        <a
                                            href="#"
                                            className="ml-4"
                                            style={{ fontSize: 12, color: '#ff5629' }}
                                            onClick={e => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                onLinkVariant(_variant?.id)
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: 'Liên kết' })}
                                        </a>


                                    </div>
                                }
                            </AuthorizationWrapper>
                        </div>
                    </div>
                    {
                        index == 2 && canExpand && !isExpand && (
                            <div className='mt-8'>
                                <a className='d-flex align-items-center ' onClick={e => {
                                    e.preventDefault()
                                    setIsExpand(true)
                                }} >
                                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                                    <span className='font-weight-normal mx-4 fs-14' style={{ color: 'rgba(0,0,0,0.85)' }} >{`${formatMessage({ defaultMessage: 'Xem thêm' })} ${productVariants.length - variants.length} SKU`}</span>
                                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                                </a>
                            </div>
                        )}
                    {
                        index == variants.length - 2 && canExpand && isExpand && (
                            <div className='mt-8'>
                                <a className='d-flex align-items-center ' onClick={e => {
                                    e.preventDefault()
                                    setIsExpand(false)
                                }} >
                                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                                    <span className='font-weight-normal mx-4 fs-14' style={{ color: 'rgba(0,0,0,0.85)' }} >{formatMessage({ defaultMessage: `Thu gọn` })}</span>
                                    <span style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.15)', flex: 1 }} />
                                </a>
                            </div>
                        )
                    }

                </td>
                <td style={{ verticalAlign: 'top', borderLeft: 'none', borderRight: 'none' }} className='text-center fs-14'>
                    {formatNumberToCurrency(_variant?.price)} đ
                </td>
                <td style={{ verticalAlign: 'top', borderLeft: 'none' }} className='text-center fs-14'>
                    {!!_store?.enable_multi_warehouse && (
                        <div className='d-flex align-items-center justify-content-center'>
                            <span className='mr-2'>{formatNumberToCurrency(_variant?.stock_on_hand)} </span>
                            <span>{`(có sẵn ${formatNumberToCurrency(_variant?.sellable_stock)})`}</span>
                            <svg
                                className="ml-2 bi bi-house-door-fill cursor-pointer"
                                color="#ff5629"
                                xmlns="http://www.w3.org/2000/svg"
                                width="16" height="16"
                                fill="currentColor"
                                viewBox="0 0 16 16"
                                onClick={() => {
                                    onShowInventory({
                                        sku: _variant?.sku,
                                        variant_id: _variant?.id,
                                        store_id: _store?.id
                                    })
                                }}
                            >
                                <path d="M6.5 14.5v-3.505c0-.245.25-.495.5-.495h2c.25 0 .5.25.5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5Z" />
                            </svg>
                        </div>
                    )}
                    {!_store?.enable_multi_warehouse && (
                        <>
                            <span>{formatNumberToCurrency(_variant?.stock_on_hand)} </span>
                            <span>{`(có sẵn ${formatNumberToCurrency(_variant?.sellable_stock)})`}</span>
                        </>
                    )}
                </td>
            </>
        )
    }

    const rowSpan = params?.type != TYPE_COUNT.CAN_TOI_UU_NOI_DUNG && hasAttribute ? variants.length : 1;
    const productSeos = product?.productSeos || [];

    return <>
        <tr style={!hasAttribute ? { borderBottom: '1px solid #F0F0F0', } : {}} >
            <td style={{ verticalAlign: 'top', borderRight: 'none' }} rowSpan={rowSpan}>
                <Checkbox
                    size="checkbox-md"
                    disabled={product?.status === 3}
                    isSelected={isSelected}
                    onChange={() => {
                        if (isSelected) {
                            setIds(prev => prev.filter(_id => _id.id != product.id))
                        } else {
                            setIds(prev => prev.concat([product]))
                        }
                    }}
                />
            </td>
            <td style={{ verticalAlign: 'top', borderLeft: 'none' }} rowSpan={rowSpan} >
                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }} className="mb-4">
                    <div
                        style={{
                            backgroundColor: '#F7F7FA',
                            width: 40, height: 40,
                            borderRadius: 8,
                            overflow: 'hidden',
                            minWidth: 40,
                            cursor: 'pointer'
                        }}
                        onClick={e => {
                            e.preventDefault();
                            window.open(`/product-stores/edit/${product.id}`, '_blank')
                        }}
                        className='mr-6'
                    >
                        {
                            !!assetUrl && <HoverImage url={assetUrl} defaultSize={{ width: 40, height: 40 }} size={{ width: 320, height: 320 }} />
                        }
                    </div>
                    <div>

                        <InfoProduct
                            name={product.name}
                            sku={product.sku}
                            url={check_permission(user, ['product_store_draft_detail']) ? `/product-stores/edit/${product.id}` : ""}
                        />
                        <p className="d-flex mb-2" style={_store?.status == 1 ? {} : { opacity: 0.5 }}  ><img style={{ width: 16, height: 16 }} src={_channel?.logo_asset_url} className="mr-2" /><span className='fs-14' >{_store?.name}</span></p>

                        <div className="d-flex justify-content-between align-items-center"  >
                            <AuthorizationWrapper keys={['product_store_connect_view']}>
                                {

                                    product?.sme_product_id ? <div style={{ display: 'flex', alignItems: 'center' }} >
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            className="tw-cursor-pointer"
                                            onClick={e => {
                                                if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                                                    return
                                                }
                                                onShowProductConnect(product?.sme_product_id)
                                            }}
                                            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onShowProductConnect(product?.sme_product_id); } }}
                                        >
                                            <StatusBadge type="linked" label={formatMessage({ defaultMessage: 'Đã liên kết kho' })} className="tw-text-xs" />
                                        </span>
                                    </div> : <div className="d-flex justify-content-between align-items-center"  >
                                        <div>
                                            <StatusBadge type="unlinked" label={formatMessage({ defaultMessage: 'Chưa liên kết' })} className="tw-text-xs" />
                                            <a
                                                className="ml-4"
                                                style={{ fontSize: 12, color: '#ff5629' }}
                                                onClick={e => {
                                                    if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                                                        return
                                                    }
                                                    e.preventDefault();
                                                    onLink(product?.id)
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Liên kết' })}
                                            </a>
                                        </div>


                                    </div>
                                }
                            </AuthorizationWrapper>
                            <p className={product?.status == 10 ? 'text-success' : 'text-secondary'}>{product?.platform_text_status || ''}</p>
                        </div>
                    </div>
                </div>
            </td>

            {params?.type == TYPE_COUNT.CAN_TOI_UU_NOI_DUNG ?
                <>
                    <td>
                        <SEOStatusLabel is_pass={productSeos?.find(p => p?.type == TYPE_TITLE)?.is_pass}
                            onClick={() => {
                                set_list_need_improve(productSeos?.find(p => p?.type == TYPE_TITLE)?.list_need_improve || [])
                            }} />
                    </td>
                    <td>
                        <SEOStatusLabel is_pass={productSeos?.find(p => p?.type == TYPE_DES)?.is_pass}
                            onClick={() => {
                                set_list_need_improve(productSeos?.find(p => p?.type == TYPE_DES)?.list_need_improve || [])
                            }} />
                    </td>
                </> :
                <>
                    {!hasAttribute && (infoVariant(variants[0], 0, false))}
                    {hasAttribute && variants.slice(0, 1).map((_variant, index) => {
                        return infoVariant(_variant, index)
                    })}
                    <td className='fs-14' style={{ verticalAlign: 'top', whiteSpace: 'pre-wrap' }} rowSpan={rowSpan} >
                        <div className="d-flex flex-column mb-2">
                            <span className="mb-1">{formatMessage({ defaultMessage: `Thời gian tạo` })}</span>
                            {dayjs(product.created_at).format('DD/MM/YYYY[\n]HH:mm')}
                        </div>
                        <div className="d-flex flex-column mb-2">
                            <span className="mb-1">{formatMessage({ defaultMessage: `Thời gian cập nhật` })}</span>
                            {dayjs(product.updated_at).format('DD/MM/YYYY[\n]HH:mm')}
                        </div>
                    </td>
                </>
            }
            <td className='text-center fs-14' style={{ verticalAlign: 'center', padding: 0 }} rowSpan={rowSpan} >
                {renderAction}
            </td>
        </tr>
        {
            params?.type != TYPE_COUNT.CAN_TOI_UU_NOI_DUNG && hasAttribute && variants.slice(1).map((_variant, index) => {
                return (
                    <tr>
                        {infoVariant(_variant, index)}
                    </tr>
                )
            })
        }
        <ModalProductSeoChecking
            list_need_improve={list_need_improve}
            onHide={() => { set_list_need_improve(null) }}
        />
    </>
})

export const SEOStatusLabel = ({ onClick, is_pass }) => {
    const { formatMessage } = useIntl()
    if (is_pass === 1)
        return <div
            className="px-4 py-1"
            style={{ borderRadius: 32, background: "#41E43233", border: "1px solid #41E432", marginLeft: 4, fontSize: 13, width: "fit-content" }}>
            {formatMessage({ defaultMessage: "Đã tối ưu" })}
        </div>

    if (is_pass === 0)
        return <div
            onClick={onClick}
            className="px-4 py-1 cursor-pointer d-flex align-items-center"
            style={{ borderRadius: 32, background: "#FFCC004D", border: "1px solid #FFCC00", marginLeft: 4, fontSize: 13, width: "fit-content" }}>
            {formatMessage({ defaultMessage: "Cần cải thiện" })} <RefButton />
        </div>
    return <>--</>
}

export const ModalProductSeoChecking = ({ list_need_improve, onHide }) => {
    const { formatMessage } = useIntl()
    return <Modal show={!!list_need_improve} onHide={onHide} size="md" centered>
        <Modal.Header
            style={{
                padding: "16px",
                fontSize: "20px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                background: "rgb(253, 243, 200)",
                justifyContent: "left"
            }}>
            {formatMessage({ defaultMessage: "Các tiêu chí cần tối ưu SEO" })}
            <RefButton />
        </Modal.Header>
        <Modal.Body className='px-0'>
            {(list_need_improve || []).map((item, index) => {
                return <div key={index} style={{ padding: "10px 20px", borderBottom: "1px solid #ebedf3", fontSize: 16, display: "flex" }}>
                    <div>{index + 1}.</div>
                    <div className="ml-1">{item?.reason}</div>
                </div>
            })}
        </Modal.Body>
    </Modal>
}

const check_permission = (user, keys) => {
    return !user?.is_subuser || keys?.some(key => user?.permissions?.includes(key))
}