
/*
 * Created by duydatpham@gmail.com on 23/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import dayjs from 'dayjs';
import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useMemo, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { Checkbox } from '@/ui/common/Checkbox';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import HoverImage from '../../../../components/HoverImage';
import InfoProduct from '../../../../components/InfoProduct';
import { formatNumberToCurrency } from '../../../../utils';
import { queryCheckExistSkuMain } from '../../Products/ProductsUIHelpers';
import { useProductsUIContext } from '../ProductsUIContext';
import * as uiHelpers from '../ProductsUIHelpers';
import { TYPE_DES, TYPE_TITLE } from '../../../../utils/functionAI';
import { ModalProductSeoChecking, SEOStatusLabel } from '../products-list-draf/ProductRow';
import { CHANNEL_FACEBOOK } from '../../../../constants';
import StatusBadge from '../../../../ui/common/StatusBadge';

export default memo(({ product,
    op_connector_channels,
    sc_stores,
    onHide,
    onReload,
    setStoreDisconnect,
    onLink,
    onLinkVariant,
    onShowProductConnect,
    onShowProductVariantConnect,
    onCheckExistSku,
    onShowInventory,
    setOpenModalCampaign,
    setCampaignList,
    dataCampaign,
}) => {
    const { formatMessage } = useIntl();
    const [list_need_improve, set_list_need_improve] = useState(null)
    const history = useHistory();
    const { addToast } = useToasts();
    const [isExpand, setIsExpand] = useState(false);
    const { ids, setIds } = useProductsUIContext();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const productVariants = product.productVariants;
    const user = useSelector((state) => state.auth.user);
    const campaignByVariant = dataCampaign?.mktGetCampaignByVariant?.flatMap(campaign => {
        return campaign?.campaignItem?.map(item => {
            return {
                ...item,
                end_time: campaign.end_time,
                discount_type: campaign.discount_type,
                start_time: campaign.start_time,
                status: campaign.status,
                name: campaign?.name,
                type: campaign?.type
            }
        })
    })

    let variants = isExpand ? productVariants : productVariants.slice(0, 4)
    let canExpand = productVariants.length > 4

    let _store = sc_stores.find(_st => _st.id == product.store_id)
    let _channel = op_connector_channels.find(_st => _st.code == product.connector_channel_code)


    const renderAction = useMemo(() => {
        const isHaravan = _channel?.code == "haravan"
        const isUpbase = _channel?.code == "upbase"
        const isTiki = _channel?.code == "tiki"
        const isFacebook = _channel?.code == CHANNEL_FACEBOOK
        // product.status = 0: đã ẩn
        // product.status = 10: đang hoạt động

        return (
            <Dropdown drop='down'>
                <Dropdown.Toggle
                    className='btn-outline-secondary'
                    disabled={product?.status === 3}
                    style={product?.status === 3 ? { cursor: 'not-allowed', opacity: 0.4 } : {}}
                >
                    {formatMessage({ defaultMessage: `Chọn` })}
                </Dropdown.Toggle>
                <Dropdown.Menu style={{ zIndex: 99 }}>
                    {params?.type == uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG ?
                        <>
                            <AuthorizationWrapper keys={['product_store_detail']}>
                                <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                    window.open(`/product-stores/edit/${product.id}`, '_blank')
                                }} >{formatMessage({ defaultMessage: `Chỉnh sửa` })}</Dropdown.Item>
                            </AuthorizationWrapper>
                            {!isHaravan && !isTiki && <AuthorizationWrapper keys={['product_store_view']}>
                                {!!product.ref_url &&
                                    <Dropdown.Item className="mb-1 d-flex" href={product.ref_url} rel='noreferrer' target='_blank'>{formatMessage({ defaultMessage: 'Xem sản phẩm trên sàn' })}</Dropdown.Item>
                                }
                            </AuthorizationWrapper>}
                        </> :
                        <>
                            {(isHaravan || isUpbase || isTiki) ?
                                <>
                                    <AuthorizationWrapper keys={['product_store_action']}>
                                        {!!product?.ref_id && (
                                            <Dropdown.Item
                                                className="mb-1 d-flex"
                                                onClick={async e => {
                                                    e.preventDefault();
                                                    if (_store?.status != 1) {
                                                        setStoreDisconnect([_store.name])
                                                        return
                                                    }
                                                    onReload({
                                                        product: [product],
                                                        isLinked: !!product?.sme_product_id
                                                    })
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: `Tải lại` })}
                                            </Dropdown.Item>
                                        )}
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['product_store_detail']}>
                                        <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                            window.open(`/product-stores/edit/${product.id}`, '_blank')
                                        }} >{formatMessage({ defaultMessage: `Chỉnh sửa` })}</Dropdown.Item>
                                    </AuthorizationWrapper>
                                    {isUpbase && <AuthorizationWrapper keys={['product_store_view']}>
                                        {!!product.ref_url &&
                                            <Dropdown.Item className="mb-1 d-flex" href={product.ref_url} target='_blank' rel='noreferrer'>{formatMessage({ defaultMessage: 'Xem sản phẩm trên sàn' })}</Dropdown.Item>
                                        }
                                    </AuthorizationWrapper>}
                                    {isHaravan && <>
                                        <AuthorizationWrapper keys={['product_store_remove']}>
                                            <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                                if (_store?.status != 1) {
                                                    setStoreDisconnect([_store.name])
                                                    return
                                                }
                                                onHide({
                                                    action_type: 1,
                                                    list_product_id: [product.id]
                                                })
                                            }}
                                            >
                                                {formatMessage({ defaultMessage: `Xoá sản phẩm` })}
                                            </Dropdown.Item>
                                        </AuthorizationWrapper>
                                        <AuthorizationWrapper keys={['product_store_create_sme_product']}>
                                            <Dropdown.Item onClick={async e => {
                                                e.preventDefault();
                                                const isPass = !product?.sme_product_id && product?.productVariants?.every(_variant => !_variant?.sme_product_variant_id);
                                                if (!isPass) {
                                                    addToast(formatMessage({ defaultMessage: 'Sản phẩm đã liên kết kho' }), { appearance: 'error' })
                                                    return;
                                                }
                                                if (product?.sku) {
                                                    onCheckExistSku(true);
                                                    const checkedExistSku = await queryCheckExistSkuMain(null, product?.sku);
                                                    onCheckExistSku(false);
                                                    if (!!checkedExistSku) {
                                                        addToast(formatMessage({ defaultMessage: 'Sản phẩm đã tồn tại trong kho' }), { appearance: 'error' })
                                                        return;
                                                    }
                                                }
                                                history.push({
                                                    pathname: '/product-stores/single',
                                                    state: {
                                                        store_id: product?.store_id || null,
                                                        products: [product],
                                                    }
                                                })
                                            }} className="mb-1 d-flex" >
                                                {formatMessage({ defaultMessage: 'Tạo sản phẩm kho' })}
                                            </Dropdown.Item>
                                        </AuthorizationWrapper>
                                    </>}
                                </>
                                : <>
                                    <AuthorizationWrapper keys={['product_store_detail']}>
                                        <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                            window.open(`/product-stores/edit/${product.id}`, '_blank')
                                        }} >{formatMessage({ defaultMessage: `Chỉnh sửa` })}</Dropdown.Item>
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['product_store_action']}>
                                        {!!product?.ref_id && (
                                            <Dropdown.Item
                                                className="mb-1 d-flex"
                                                onClick={async e => {
                                                    e.preventDefault();
                                                    if (_store?.status != 1) {
                                                        setStoreDisconnect([_store.name])
                                                        return
                                                    }
                                                    onReload({
                                                        product: [product],
                                                        isLinked: !!product?.sme_product_id
                                                    })
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: `Tải lại` })}
                                            </Dropdown.Item>
                                        )}
                                        {
                                            product?.status == 10 && !!product.ref_id && <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                                if (_store?.status != 1) {
                                                    setStoreDisconnect([_store.name])
                                                    return
                                                }
                                                onHide({
                                                    action_type: 2,
                                                    list_product_id: [product.id]
                                                })
                                            }} >
                                                {formatMessage({ defaultMessage: `Ẩn sản phẩm` })}
                                            </Dropdown.Item>
                                        }
                                        {
                                            product?.status == 0 && <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                                if (_store?.status != 1) {
                                                    setStoreDisconnect([_store.name])
                                                    return
                                                }
                                                onHide({
                                                    action_type: 3,
                                                    list_product_id: [product.id]
                                                })
                                            }} >
                                                {formatMessage({ defaultMessage: `Hiện sản phẩm` })}
                                            </Dropdown.Item>
                                        }
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['product_store_remove']}>
                                        <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                            if (_store?.status != 1) {
                                                setStoreDisconnect([_store.name])
                                                return
                                            }
                                            onHide({
                                                action_type: 1,
                                                list_product_id: [product.id]
                                            })
                                        }}
                                        >
                                            {formatMessage({ defaultMessage: `Xoá sản phẩm` })}
                                        </Dropdown.Item>
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['product_store_view']}>
                                        {!!product.ref_url &&
                                            <Dropdown.Item className="mb-1 d-flex" href={product.ref_url} target='_blank' rel='noreferrer'>{formatMessage({ defaultMessage: 'Xem sản phẩm trên sàn' })}</Dropdown.Item>
                                        }
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['product_store_create_sme_product']}>
                                        <Dropdown.Item onClick={async e => {
                                            e.preventDefault();

                                            const isPass = !product?.sme_product_id && product?.productVariants?.every(_variant => !_variant?.sme_product_variant_id);
                                            if (!isPass) {
                                                addToast(formatMessage({ defaultMessage: 'Sản phẩm đã liên kết kho' }), { appearance: 'error' })
                                                return;
                                            }

                                            if (product?.sku) {
                                                onCheckExistSku(true);
                                                const checkedExistSku = await queryCheckExistSkuMain(null, product?.sku);
                                                onCheckExistSku(false);
                                                if (!!checkedExistSku) {
                                                    addToast(formatMessage({ defaultMessage: 'Sản phẩm đã tồn tại trong kho' }), { appearance: 'error' })
                                                    return;
                                                }

                                            }

                                            history.push({
                                                pathname: '/product-stores/single',
                                                state: {
                                                    store_id: product?.store_id || null,
                                                    products: [product],
                                                }
                                            })
                                        }} className="mb-1 d-flex" >
                                            {formatMessage({ defaultMessage: 'Tạo sản phẩm kho' })}
                                        </Dropdown.Item>
                                    </AuthorizationWrapper>
                                </>}
                        </>}
                </Dropdown.Menu>
            </Dropdown>
        )
    }, [product?.status, product.ref_url, _store?.status, product?.ref_id, product])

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

    const infoVariant = (_variant, index = 0, hasAttribute = true) => {
        const variantCampaign = campaignByVariant?.filter(campaign => {
            return campaign?.sc_variant_id == _variant?.id && (new Date(campaign?.end_time * 1000) > new Date()) && campaign?.status == 2
        })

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
                <td key={index} style={{ fontSize: '13px', verticalAlign: 'top', borderRight: 'none' }} >
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 5 }} >
                        <div>
                            <InfoProduct
                                short={true}
                                sku={_variant?.sku}
                            />
                            {hasAttribute && <p style={{ verticalAlign: 'top' }} className='font-weight-normal mb-2 text-secondary-custom fs-12'>{combinationVariant(_variant)}</p>}
                            <AuthorizationWrapper keys={['product_store_connect_view']}>
                                {
                                    _variant?.sme_product_variant_id ? (
                                        <div className="d-flex align-items-center">
                                            <a
                                                href="#"
                                                className="tw-cursor-pointer tw-no-underline"
                                                onClick={e => {
                                                    e.preventDefault();
                                                    onShowProductVariantConnect(_variant?.sme_product_variant_id, _variant.id);
                                                }}
                                            >
                                                <StatusBadge type="linked" label={formatMessage({ defaultMessage: 'Đã liên kết hàng hóa' })} />
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="d-flex align-items-center">
                                            <StatusBadge type="unlinked" label={formatMessage({ defaultMessage: 'Chưa liên kết' })} />
                                            <a
                                                href="#"
                                                className="tw-ml-2 tw-text-xs tw-text-primary tw-font-normal"
                                                onClick={e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    onLinkVariant(_variant?.id);
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Liên kết' })}
                                            </a>
                                        </div>
                                    )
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
                <td key={index + "-"} className='fs-14' style={{ verticalAlign: 'top', borderLeft: 'none', borderRight: 'none' }} >
                    <p>{formatNumberToCurrency(_variant?.price)} đ</p>
                    <AuthorizationWrapper keys={['marketing_list_view']}>
                        {!!variantCampaign?.length && <a
                            className='px-2'
                            style={{ backgroundColor: '#ff5629', fontSize: 12, color: 'white', borderRadius: 2 }}
                            onClick={e => {
                                e.preventDefault();
                                setCampaignList(variantCampaign)
                                setOpenModalCampaign(true)
                            }}
                        >
                            {variantCampaign?.length} Ưu đãi
                        </a>}
                    </AuthorizationWrapper>
                </td>
                <td key={index + "--"} className='fs-14' style={{ verticalAlign: 'top', borderLeft: 'none' }} >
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

    const rowSpan = params?.type != uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG && hasAttribute ? variants.length : 1;
    const productSeos = product?.productSeos || [];

    return <>
        <tr style={!hasAttribute ? { borderBottom: '1px solid #F0F0F0' } : {}} >
            {params.type !== uiHelpers.TYPE_COUNT.HANG_HOA_AO &&
                <td style={{ verticalAlign: 'top', borderRight: 'none' }} rowSpan={rowSpan}>
                    <Checkbox
                        isSelected={isSelected}
                        disabled={product?.status === 3}
                        title=""
                        onChange={() => {
                            if (isSelected) {
                                setIds(prev => prev.filter(_id => _id.id != product.id))
                            } else {
                                setIds(prev => prev.concat([product]))
                            }
                        }}
                    />
                </td>}
            <td style={{ verticalAlign: 'top', borderLeft: 'none' }} rowSpan={rowSpan} >
                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }} className="mb-4" >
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
                            !!assetUrl && <HoverImage defaultSize={{ width: 68, height: 68 }} url={assetUrl} size={{ width: 320, height: 320 }} />
                        }
                    </div>
                    <div className='w-100'>
                        {product?.platform_text_status && (
                            <StatusBadge
                                type={product?.status === 10 ? 'success' : product?.status === 4 ? 'warning' : 'secondary'}
                                label={product?.platform_text_status}
                                className="tw-mb-1 tw-text-xs"
                            />
                        )}
                        <InfoProduct
                            short={true}
                            name={product.name}
                            sku={product.sku}
                            isSingle={true}
                            url={check_permission(user, ["product_store_detail"]) ? `/product-stores/edit/${product.id}` : ""}
                        />
                        <p className="d-flex mb-2" style={_store?.status == 1 ? {} : { color: '#000000A6' }}  ><img style={{ width: 16, height: 16 }} src={_channel?.logo_asset_url} className="mr-2" /><span className='fs-14' >{_store?.name}</span></p>
                        <div className="d-flex justify-content-between align-items-center"  >
                            <AuthorizationWrapper keys={['product_store_connect_view']}>
                                {
                                    product?.sme_product_id ? (
                                        <div className="d-flex align-items-center">
                                            <a
                                                href="#"
                                                className="tw-cursor-pointer tw-no-underline"
                                                onClick={e => {
                                                    e.preventDefault();
                                                    if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) return;
                                                    onShowProductConnect(product?.sme_product_id);
                                                }}
                                            >
                                                <StatusBadge type="linked" label={formatMessage({ defaultMessage: 'Đã liên kết kho' })} className="tw-text-xs" />
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="d-flex align-items-center">
                                            <StatusBadge type="unlinked" label={formatMessage({ defaultMessage: 'Chưa liên kết' })} className="tw-text-xs" />
                                            <a
                                                href="#"
                                                className="tw-ml-2 tw-text-xs tw-text-primary tw-font-normal"
                                                onClick={e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) return;
                                                    onLink(product?.id);
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Liên kết' })}
                                            </a>
                                        </div>
                                    )
                                }
                            </AuthorizationWrapper>
                           
                        </div>
                    </div>
                </div>
            </td>
            {
                params?.type == uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG ?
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

            {params?.type != uiHelpers.TYPE_COUNT.HANG_HOA_AO &&
                < td className='text-center fs-14' style={{ verticalAlign: 'top' }} rowSpan={rowSpan} >
                    {renderAction}
                </td>}
        </tr>
        {
            (params?.type != uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG && hasAttribute) && variants.slice(1).map((_variant, index) => {
                return (
                    <tr key={index}>
                        {infoVariant(_variant, index)}
                    </tr>
                )

            })
        }
        <ModalProductSeoChecking list_need_improve={list_need_improve} onHide={() => { set_list_need_improve(null) }} />
    </>
})

const check_permission = (user, keys) => {
    return !user?.is_subuser || keys?.some(key => user?.permissions?.includes(key))
}