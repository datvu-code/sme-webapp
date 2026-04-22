/*
 * Created by duydatpham@gmail.com on 23/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import { useMutation } from '@apollo/client'
import dayjs from 'dayjs'
import _ from 'lodash'
import React, { memo, useCallback, useMemo } from 'react'
import { Dropdown, OverlayTrigger, Tooltip } from 'react-bootstrap'
import SVG from "react-inlinesvg"
import { useIntl } from 'react-intl'
import { Link } from 'react-router-dom'
import { useToasts } from 'react-toast-notifications'
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
import { Checkbox } from '@/ui/common/Checkbox'
import StatusBadge from '@/ui/common/StatusBadge'
import Alert from '@/ui/common/Alert'
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper'
import HoverImage from '../../../../components/HoverImage'
import InfoProduct from '../../../../components/InfoProduct'
import mutate_scProductSyncUpOnly from '../../../../graphql/mutate_scProductSyncUpOnly'
import { useProductsUIContext } from '../ProductsUIContext'
import { PRODUCT_SYNC_STATUS } from '../ProductsUIHelpers'

const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
    <a
        href=""
        ref={ref}
        onClick={(e) => {
            e.preventDefault();
            onClick(e);
        }}
    >
        {children}
    </a>
));

export default memo(({ product, op_connector_channels, sc_stores, setStoreDisconnect }) => {
    const { formatMessage } = useIntl()
    const { ids, setIds } = useProductsUIContext();
    const [scProductSyncUp, { loading }] = useMutation(mutate_scProductSyncUpOnly, {
        refetchQueries: ['scGetUpbaseSmeProducts', 'scStatisticUpbaseSmeProducts']
    })
    const { addToast } = useToasts();

    const isSelected = ids.some(_id => _id.id == product.id)
    let _store = sc_stores.find(_st => _st.id == product.store_id)
    let _channel = op_connector_channels.find(_st => _st.code == product.connector_channel_code)



    const _syncUp = useCallback(async (sme_product_id, id) => {
        let { data, errors } = await scProductSyncUp({
            variables: {
                products: [id]
            }
        })

        if (!!errors || !data?.scProductSyncUpOnly?.success) {
            if (!!errors)
                addToast(errors[0]?.message, { appearance: 'error' });
            else {
                addToast(data?.scProductSyncUpOnly?.message, { appearance: 'error' });
            }
        } else {
            addToast(data?.scProductSyncUpOnly?.message || formatMessage({ defaultMessage: 'Bắt đầu đồng bộ lên gian gian hàng' }), { appearance: 'success' });
        }
    }, [])

    const renderAction = useMemo(() => {
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_ERROR ||
            product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_LOADED ||
            product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_OUT_OF_SYNC)
            return (
                <span className="tw-inline-flex">
                    <AuthorizationWrapper keys={['product_store_sync_up']}>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({ defaultMessage: 'Đồng bộ' })}
                                </Tooltip>
                            }
                        >
                            <button
                                className="btn btn-icon btn-light btn-sm"
                                onClick={e => {
                                    e.preventDefault();
                                    if (_store?.status == 1)
                                        _syncUp(product.sme_product_id, product.id)
                                    else {
                                        setStoreDisconnect([_store?.name])
                                    }
                                }}
                                disabled={loading}
                            >
                                {
                                    loading ? <span className="spinner spinner-primary mr-6" /> : <span className="svg-icon svg-icon-md svg-icon-control">
                                        <SVG src={toAbsoluteUrl("/media/svg/ic-sync.svg")} />
                                    </span>
                                }
                            </button>
                        </OverlayTrigger>
                    </AuthorizationWrapper>
                </span>
            )
    }, [product, loading, _store])

    const renderStatus = useMemo(() => {
        if (product?.status == 2) {
            return <StatusBadge type="warning" label={formatMessage({ defaultMessage: 'Chưa đồng bộ' })} />
        }
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_SYNCED)
            return <StatusBadge type="success" label={formatMessage({ defaultMessage: 'Đã đồng bộ' })} />
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_ERROR)
            return (
                <span className="tw-inline-flex tw-items-center tw-gap-1.5">
                    <StatusBadge type="error" label={formatMessage({ defaultMessage: 'Đồng bộ lỗi' })} />
                    <OverlayTrigger
                        placement="bottom"
                        overlay={<Tooltip>{product.sync_error_message}</Tooltip>}
                    >
                        <i className="flaticon-warning text-danger tw-cursor-help" />
                    </OverlayTrigger>
                </span>
            )
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_LOADED)
            return <StatusBadge type="secondary" label={formatMessage({ defaultMessage: 'Đã tải' })} />
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_SYNCING)
            return <StatusBadge type="warning" label={formatMessage({ defaultMessage: 'Đang đồng bộ' })} />
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_OUT_OF_SYNC)
            return <StatusBadge type="warning" label={formatMessage({ defaultMessage: 'Đang đồng bộ' })} />
        return null
    }, [product])
    const errorRow = useMemo(() => {
        if (product.sync_status == PRODUCT_SYNC_STATUS.SYNC_STATUS_ERROR && product.sync_error_message) {
            return (
                <tr style={{ borderBottom: '1px solid #F0F0F0' }}>
                    <td colSpan={6} className="tw-p-0 tw-pt-0 tw-pb-2">
                        <Alert type="error" message={product.sync_error_message} />
                    </td>
                </tr>
            );
        }
        return null;
    }, [product])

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

    return (
    <>
    <tr style={{
        borderBottom: errorRow ? 'none' : '1px solid #F0F0F0',
        position: 'relative',
    }} >
        <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}>
            <Checkbox
                title=""
                isSelected={isSelected}
                onChange={(e) => {
                    if (isSelected) {
                        setIds(prev => prev.filter(_id => _id.id != product.id))
                    } else {
                        setIds(prev => prev.concat([{
                            id: product.id,
                            sme_product_id: product.sme_product_id,
                            sync_status: product.sync_status,
                            store_status: _store?.status,
                            store_name: _store?.name
                        }]))
                    }
                }}
            />
        </td>
        <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}  >
            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 16, minWidth: 0 }}>
                <Link to={`/product-stores/edit/${product.id}`} >
                    <div style={{
                        backgroundColor: '#F7F7FA',
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        overflow: 'hidden',
                        minWidth: 40
                    }} className="tw-shrink-0 tw-mr-3" >
                        {
                            !!assetUrl && <HoverImage defaultSize={{ width: 40, height: 40 }} url={assetUrl} size={{ width: 320, height: 320 }} />
                        }
                    </div>
                </Link>
                <div className='w-100'>

                    {
                        product?.variantAttributeValues?.length == 0 && <div>
                            <InfoProduct
                                name={product.name}
                                url={`/product-stores/edit/${product.id}`}
                                sku={product.sku}
                            />
                        </div>
                    }
                    {
                        product?.variantAttributeValues?.length > 0 && (
                            <>
                                <InfoProduct
                                    name={product.name}
                                    url={`/product-stores/edit/${product.id}`}
                                />
                                <Dropdown drop='down' >
                                    <Dropdown.Toggle as={CustomToggle} id="dropdown-custom-components">
                                        <div className='tw-inline-flex tw-items-center tw-gap-1.5 tw-whitespace-nowrap'>
                                            <span className="svg-icon svg-icon-md svg-icon-control  mr-2" >
                                                <SVG src={toAbsoluteUrl("/media/svg/ic_add_primary_.svg")} />
                                            </span>
                                            <span >{product?.productVariants?.length} SKU</span>
                                        </div>
                                    </Dropdown.Toggle>

                                    <Dropdown.Menu>
                                        {
                                            product?.productVariants?.map((_variant, index) => {
                                                return (
                                                    <Dropdown.Item toggle={false} key={`prod-${index}`} className="mb-1 d-flex"  >
                                                        <InfoProduct
                                                            sku={_variant.sku}
                                                        />
                                                    </Dropdown.Item>
                                                )
                                            })
                                        }
                                    </Dropdown.Menu>
                                </Dropdown>
                            </>

                        )
                    }

                </div>
            </div>
        </td>
        <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}>
            <p className="mb-1 d-flex" style={_store?.status == 1 ? {} : { opacity: 0.5 }}  ><img style={{ width: 20, height: 20 }} src={_channel?.logo_asset_url} className="mr-2" /><span >{_store?.name}</span></p>
        </td>
        <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}>
            {/* hh:mm dd/mm/yyyy */}
            {(product.synced_up_at || product.created_at) ? dayjs(product.synced_up_at || product.created_at).format('HH:mm DD/MM/YYYY') : ''}
        </td>
        <td className='pt-6' style={{ verticalAlign: 'top' }} >
            {renderStatus}
        </td>
        <td className='pt-6' style={{ verticalAlign: 'top', padding: 0, paddingRight: 8 }} >
            {renderAction}
        </td>
    </tr>
    {errorRow}
    </>
    );
})