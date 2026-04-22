import React, { Fragment, memo, useMemo, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from 'react-intl';
import Skeleton from "react-loading-skeleton";
import 'react-loading-skeleton/dist/skeleton.css';
import HoverImage from "../../../../components/HoverImage";
import InfoProduct from "../../../../components/InfoProduct";
import { formatNumberToCurrency } from '../../../../utils';
import ModalCombo from "../../Products/products-list/dialog/ModalCombo";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";


const OrderDetailSmeRow = memo(({
    key, order, index, loadingSmeVariant, smeVariants, smeWarehouseOrder
}) => {
    const smeVariant = smeVariants?.find(variant => variant?.id == order?.sme_variant_id);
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

    const smeWarehouseInventory = useMemo(() => {
        return smeVariant?.inventories?.find(iv => iv?.sme_store_id == smeWarehouseOrder?.id)
    }, [smeWarehouseOrder, smeVariant]);

    const { formatMessage } = useIntl();

    return (
        <Fragment>
            {!!dataCombo && <ModalCombo
                dataCombo={dataCombo}
                onHide={() => setDataCombo(null)}
            />}
            <tr key={key} style={{ borderBottom: '1px solid #D9D9D9', }}>
                <td className='pt-2 pb-1' style={{ verticalAlign: 'top' }}>
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 16 }}>
                        {loadingSmeVariant && (
                            <Skeleton
                                style={{
                                    width: 60, height: 60, marginRight: 4,
                                    borderRadius: 4, minWidth: 60
                                }}
                                count={1}
                            />
                        )}
                        {!loadingSmeVariant && <div
                            style={{
                                backgroundColor: '#F7F7FA',
                                width: 60, height: 60,
                                borderRadius: 4,
                                overflow: 'hidden',
                                minWidth: 60,
                                cursor: 'pointer'
                            }}
                            onClick={e => {
                                e.preventDefault();
                            }}
                            className='mr-6'
                        >
                            <HoverImage size={{ width: 320, height: 320 }} defaultSize={{ width: 60, height: 60 }} url={imgVariant?.asset_url} />
                        </div>}
                        <div className="w-100 d-flex flex-column">
                            {!!order?.is_gift && (
                                <div className="d-flex  align-items-center">
                                    <div style={{ border: '1px solid #FF0000', width: 'max-content', marginBottom: '2px 4px', padding: '5px', borderRadius: '3px' }}>
                                        <span style={{ color: '#FF0000' }}> {formatMessage({ defaultMessage: 'Quà tặng' })}</span>
                                    </div>
                                    {!order?.ref_product_id && <OverlayTrigger
                                        overlay={
                                            <Tooltip>
                                                {order?.gift_logic_source}
                                            </Tooltip>
                                        }
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-1 bi bi-info-circle" viewBox="0 0 16 16">
                                            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                            <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                        </svg>
                                    </OverlayTrigger>}
                                </div>
                            )}
                            <div className="d-flex align-items-start">
                                <InfoProduct
                                    name={smeVariant?.sme_catalog_product?.name}
                                    sku={smeVariant?.sku}
                                    url={linkVariant}
                                    productOrder={false}
                                />
                                {!!smeVariant?.is_combo && <span
                                    style={{ cursor: "pointer" }}
                                    onClick={() => setDataCombo(smeVariant?.combo_items)}
                                    className="ml-4 text-primary"
                                >
                                    Combo
                                </span>}
                            </div>
                            {smeVariant?.attributes?.length > 0 && (
                                <span className="font-weight-normal my-1 text-secondary-custom fs-12">
                                    {smeVariant?.name?.replaceAll(" + ", " - ")}
                                </span>
                            )}
                            <span className="font-weight-normal mb-1 text-secondary-custom fs-12">
                                {formatMessage({ defaultMessage: 'Sẵn sàng bán' })}:{" "}
                                {(smeWarehouseInventory?.stock_available) || 0}
                            </span>
                        </div>
                    </div>

                    {order?.warehouse_error_message ?
                        <div className='col-12 mt-1' style={{ background: 'rgba(254, 86, 41, 0.31)' }}>
                            <div className='remove_border_color py-2' colSpan={12}>
                                <div className='d-flex'>
                                    <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} /> <span style={{ color: '#F80D0D', wordBreak: 'break-word' }} className='ml-4'>{formatMessage({ defaultMessage: 'Lỗi' })}: {order?.warehouse_error_message}</span>
                                </div>
                            </div>
                        </div> : null}
                </td>
                <td style={{ verticalAlign: 'top' }} className='pt-2 pb-1 text-center'>
                    {smeVariant?.unit || '--'}
                </td>
                <td style={{ verticalAlign: 'top' }} className='pt-2 pb-1'>
                    {formatNumberToCurrency(Math.round(order?.original_price / order?.quantity_purchased))}đ
                </td>
                <td style={{ verticalAlign: 'top' }} className='pt-2 pb-1 text-center'>
                    {order?.quantity_purchased || 0}

                </td>
                <td style={{ verticalAlign: 'top' }} className='pt-2 pb-1 text-right'>
                    {formatNumberToCurrency(order?.original_price)}đ
                </td>
            </tr>
        </Fragment>
    )
});

export default OrderDetailSmeRow;