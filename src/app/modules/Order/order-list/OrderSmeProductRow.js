import React, { memo, useMemo, useState } from 'react';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import HoverImage from '../../../../components/HoverImage';
import InfoProduct from '../../../../components/InfoProduct';
import ModalCombo from '../../Products/products-list/dialog/ModalCombo';
import Alert from '../../../../ui/common/Alert';

export default memo(({
    errOrder,
    isBorder,
    isGift,
    key,
    loadingSmeVariant,
    quantity_purchased,
    smeVariant,
}) => {
    const { formatMessage } = useIntl();
    const [dataCombo, setDataCombo] = useState(null);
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
            {!!dataCombo && <ModalCombo
                dataCombo={dataCombo}
                onHide={() => setDataCombo(null)}
            />}
            <div
                className="col-11 tw-pl-0"
                style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}
            >
                {loadingSmeVariant && (
                    <Skeleton
                        style={{
                            width: 40, height: 40, marginRight: 4,
                            borderRadius: 2, minWidth: 40
                        }}
                        count={1}
                    />
                )}
                {!loadingSmeVariant && <div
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
                    <HoverImage size={{ width: 320, height: 320 }} defaultSize={{ width: 40, height: 40 }} url={imgVariant?.asset_url} />
                </div>}
                <div style={{ flex: 1 }}>
                    {!!isGift && (
                        <div style={{ border: '1px solid #FF0000', width: 'max-content', marginBottom: '3px', padding: '2px 4px', borderRadius: '3px' }}>
                            <span style={{ color: '#FF0000' }}> {formatMessage({ defaultMessage: 'Quà tặng' })}</span>
                        </div>
                    )}
                    <div className='d-flex w-100'>
                        {!loadingSmeVariant && (
                            <div className='d-flex flex-column'>
                                <InfoProduct
                                    isSingle
                                    short={true}
                                    sku={smeVariant?.sku}
                                    name={smeVariant?.sme_catalog_product?.name}
                                    url={linkVariant}
                                    productOrder={false}
                                />
                                {!!smeVariant?.attributes?.length > 0 && <span className='font-weight-normal text-secondary-custom' >{smeVariant?.name?.replaceAll(' + ', ' - ')}</span>}
                            </div>
                        )}
                        {loadingSmeVariant && (
                            <div className='d-flex flex-column' style={{ flex: 1 }}>
                                <Skeleton style={{ height: 15 }} count={2} />
                            </div>
                        )}
                        {smeVariant?.combo_items?.length > 0 && (
                            <span
                                className='text-primary cursor-pointer ml-2'
                                style={{ minWidth: 'fit-content' }}
                                onClick={() => setDataCombo(smeVariant?.combo_items)}
                            >
                                Combo
                            </span>)}
                    </div>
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