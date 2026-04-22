/*
 * Created by duydatpham@gmail.com on 23/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import React, { memo, useMemo, useState } from 'react'
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
import { Checkbox } from '../../../../ui/common'
import { DropdownWrapper } from '../../../../ui/common/Dropdown'
import _ from 'lodash'
import { formatNumberToCurrency } from '../../../../utils'
import dayjs from 'dayjs'
import SVG from "react-inlinesvg";
import { Link, useLocation } from 'react-router-dom'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { FormattedMessage } from 'react-intl'
import { useProductsUIContext } from '../ProductsUIContext'
import InfoProduct from '../../../../components/InfoProduct'
import { useIntl } from 'react-intl'
import HoverImage from '../../../../components/HoverImage'
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper'
import { useSelector } from 'react-redux'
import query_sme_catalog_product_v2 from '../../../../graphql/query_sme_catalog_product_v2'
import client from '../../../../apollo'
import ModalListVariant from './dialog/ModalListVariant'

export const querySmeProductById = async (value) => {
    let { data } = await client.query({
        query: query_sme_catalog_product_v2,
        fetchPolicy: 'network-only',
        variables: {
            where: {
                id: { _eq: value }
            }
        }
    })
    return data?.sme_catalog_product[0];
}

export default memo(({ product, onShowProductConnect, onShowProductConnectVariant, onDelete, onCopyToStore, onCreateMutilTag, setDataCombo }) => {
    const location = useLocation()
    const { formatMessage } = useIntl()
    const { ids, setIds } = useProductsUIContext();
    const [showListVariant, setShowListVariant] = useState(false)
    const [productId, setProductId] = useState(null)

    const user = useSelector((state) => state.auth.user);
    const imgAssets = useMemo(() => {
        return _.minBy(product?.sme_catalog_product_assets?.filter(_asset => !_asset.is_video).map(_asset => ({
            ..._asset,
            position_show: _asset.position_show || 0
        })), 'position_show')
    }, [product?.sme_catalog_product_assets])

    const renderAction = useMemo(() => {
        if (location.pathname == '/products/list') {
            return (
                <DropdownWrapper
                    toggle={formatMessage({ defaultMessage: 'Chọn' })}
                    variant="outline"
                    drop="down"
                    style={{ maxWidth: '100%' }}
                    toggleProps={{ style: { maxWidth: '100%' } }}
                    options={[
                        {
                            label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                            authKeys: ['product_detail'],
                            className: "mb-1 d-flex",
                            onClick: async (e) => {
                                e.preventDefault();
                                if (!!product?.is_combo) {
                                    window.open(`/products/edit-combo/${product?.id}`, '_blank')
                                } else {
                                    window.open(`/products/edit/${product?.id}`, '_blank')
                                }
                            }
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Thêm tag sản phẩm' }),
                            authKeys: ['product_action'],
                            className: "mb-1 d-flex",
                            onClick: async (e) => {
                                const _product = await querySmeProductById(product?.id)
                                onCreateMutilTag([_product])
                            }
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Xoá sản phẩm' }),
                            authKeys: ['product_action'],
                            className: "mb-1 d-flex",
                            onClick: async (e) => {
                                const _product = await querySmeProductById(product?.id)
                                onDelete([_product])
                            }
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Tạo sản phẩm sàn từ sản phẩm kho' }),
                            authKeys: ['product_create_store_product'],
                            className: "mb-1 d-flex",
                            onClick: async (e) => {
                                const _product = await querySmeProductById(product?.id)
                                onCopyToStore(_product)
                            }
                        }
                    ]}
                />
            )
        }

        return (
            <OverlayTrigger
                overlay={
                    <Tooltip>
                        <FormattedMessage defaultMessage="Lưu xuống UpS" />
                    </Tooltip>
                }
            >
                <a
                    className="btn btn-icon btn-light btn-sm"
                    to={'#'}
                    onClick={() => { }}
                >
                    <span className="svg-icon svg-icon-md svg-icon-control">
                        <SVG src={toAbsoluteUrl("/media/svg/icons/General/Update.svg")} />
                    </span>
                </a>
            </OverlayTrigger>
        )
    }, [location.pathname, product, formatMessage, onCreateMutilTag, onDelete, onCopyToStore])

    const isSelected = ids.some(_id => _id.id == product.id)

    return <>
        {showListVariant && <ModalListVariant
            onHide={() => {
                setShowListVariant(false)
                setProductId(null)
            }}
            product_id={productId}
            onShowProductConnectVariant={onShowProductConnectVariant}
            setDataCombo={setDataCombo}
        />}
        <tr className="acd borderRight">
            <td style={{ verticalAlign: 'top', borderRight: 'none' }}>
                <Checkbox
                    size="checkbox-md"
                    isSelected={isSelected}
                    onChange={(e) => {
                        if (isSelected) {
                            setIds(prev => prev.filter(_id => _id.id != product.id))
                        } else {
                            setIds(prev => prev.concat([product]))
                        }
                    }}
                />
            </td>
            <td style={{ verticalAlign: 'top', borderLeft: 'none' }} >
                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                    <Link to={!!product.is_combo ? `/products/edit-combo/${product.id}` : `/products/edit/${product.id}`}>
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
                    </Link>
                    <div className='w-100'>
                        <InfoProduct
                            name={product.name}
                            short={true}
                            sku={product.sku}
                            url={!!product.is_combo ? `/products/edit-combo/${product.id}` : `/products/edit/${product.id}`}
                        />
                        <AuthorizationWrapper keys={['product_store_connect_view']}>
                            <span
                                className={`${product?.scProductMapping?.length ? 'text-primary cursor-pointer' : "text-secondary-custom"} ` + 'fs-12'}
                                onClick={() => {
                                    if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                                        return
                                    }
                                    if (product?.scProductMapping?.length === 0) return;

                                    onShowProductConnect(product?.scProductMapping?.map(_scProduct => _scProduct.sc_product_id), false, product.id);
                                }}
                            >
                                {product?.scProductMapping?.length || 0} {formatMessage({ defaultMessage: 'liên kết' })}
                            </span>
                        </AuthorizationWrapper>
                    </div>
                </div>
            </td>
            <td className='text-primary cursor-pointer' onClick={() => {
                setShowListVariant(true)
                setProductId(product?.id)
            }}>{product?.total_variant} hàng hóa</td>
            <td className='pt-6 fs-14' style={{ verticalAlign: 'top', whiteSpace: 'pre-wrap' }}>
                {
                    dayjs(product.updated_at).format('DD/MM/YYYY[\n]HH:mm')
                }
            </td>
            <td className='pt-6 text-left fs-14' style={{ verticalAlign: 'top', padding: '8px' }} >
                <div style={{ maxWidth: '100%', display: 'inline-block' }}>
                    {renderAction}
                </div>
            </td>
        </tr>
    </>
})