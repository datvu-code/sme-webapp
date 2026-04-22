import React, { memo, useMemo } from 'react';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
import { useIntl } from 'react-intl'
import InfoProduct from '../../../../components/InfoProduct';
import Alert from '../../../../ui/common/Alert';
import HoverImage from '../../../../components/HoverImage';
export default memo(({
    errOrder,
    refProductId,
    isGift,
    key,
    product_name,
    variant_name,
    variant_image,
    variant_sku,
    quantity_purchased,
    isBorder,
    connector_channel_code,
    ref_store_id,
    ref_variant_id,
    smeVariant,
    sme_variant_id,
    sc_variant_id
}) => {
    const { formatMessage } = useIntl()
    const openFloorProducts = () => {
        let url = ''
        switch (connector_channel_code) {
            case 'shopee':
                url = `https://shopee.vn/product/${ref_store_id}/${refProductId}`
                break;

            case 'lazada':
                url = `https://www.lazada.vn/-i${refProductId}-s${ref_variant_id}.html`
                break;

            case 'tiktok':
                url = `https://www.tiktok.com/view/product/${refProductId}?source=seller_center`
                break;

            default:
                break;
        }
        window.open(url || '', '_blank')
    }
    const [imgVariant, linkVariant] = useMemo(() => {
        let imgAssets = null;
        if (smeVariant?.sme_catalog_product_variant_assets?.[0]?.asset_url) {
            imgAssets = smeVariant?.sme_catalog_product_variant_assets[0]
        }

        let url = "";
        if (smeVariant?.is_combo) {
            url = `/products/edit-combo/${smeVariant?.sme_catalog_product?.id}`;
        } else if (smeVariant?.attributes?.length > 0) {
            url = `/products/stocks/detail/${smeVariant?.id}`;
        } else {
            url = `/products/edit/${smeVariant?.sme_catalog_product?.id}`;
        }

        return [imgAssets, url]
    }, [smeVariant]);
    return (
        <div key={key} className='d-flex row w-100 m-0 tw-pb-4' style={!!isBorder ? { borderBottom: '1px dashed #e5e7eb' } : {}}>
            <div
                className="col-11 tw-pl-0"
                style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}
            >
                <div
                    style={{
                        backgroundColor: '#F7F7FA',
                        width: 40, height: 40,
                        borderRadius: 2,
                        overflow: 'hidden',
                        minWidth: 40,
                        cursor: 'pointer'
                    }}
                    onClick={e => {
                        e.preventDefault();
                    }}
                    className='mr-2'
                >
                    <HoverImage
                        size={{ width: 320, height: 320 }}
                        defaultSize={{ width: 40, height: 40 }}
                        url={sc_variant_id != null && sme_variant_id == null ? variant_image : imgVariant?.asset_url}
                    />
                </div>
                <div className='w-100'>
                    {!!isGift && (
                        <div style={{ border: '1px solid #FF0000', width: 'max-content', marginBottom: '3px', padding: '2px 4px', borderRadius: '3px' }}>
                            <span style={{ color: '#FF0000' }}> {formatMessage({ defaultMessage: 'Quà tặng' })}</span>
                        </div>
                    )}

                    <InfoProduct
                        short={true}
                        name={product_name}
                        sku={variant_sku}
                        url={openFloorProducts}
                        productOrder={true}
                    />

                    {!!sc_variant_id ? (!!variant_name && (
                        <div>
                            {variant_name || ''}
                        </div>
                    ))
                        :
                        (!!smeVariant?.attributes?.length > 0 && <span className='font-weight-normal text-secondary-custom' >{smeVariant?.name?.replaceAll(' + ', ' - ')}</span>)}

                </div>
            </div>
            <div className='col-1 px-0'><span style={{ fontSize: 12 }} className="mr-1">x</span>{quantity_purchased || 0}</div>
            {errOrder && (
                <div className='col-12 mt-1'>
                    <Alert
                        type="error"
                        message={`${formatMessage({ defaultMessage: 'Lỗi' })}: ${errOrder}`}                        
                    />
                </div>
            )}
        </div>
    )
})