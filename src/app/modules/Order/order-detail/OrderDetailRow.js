import { useQuery } from "@apollo/client";
import React, { memo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from 'react-intl';
import InfoProduct from "../../../../components/InfoProduct";
import query_sc_product_by_ref_id from '../../../../graphql/query_get_product_by_ref_id';
import { formatNumberToCurrency } from '../../../../utils';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";


const OrderDetailRow = memo(({ key, order, index }) => {
    const { data: dataProductByPk } = useQuery(query_sc_product_by_ref_id, {
        variables: {
            ref_id: order?.ref_product_id,
        },
        fetchPolicy: 'network-only'
    });
    const { formatMessage } = useIntl()


    return (
        <tr key={key} style={{ borderBottom: '1px solid #D9D9D9', }}>
            <td className='pt-2 pb-1' style={{ verticalAlign: 'top' }}>
                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 16 }}>
                    <div style={{ backgroundColor: '#F7F7FA', width: 64, height: 64, borderRadius: 8, overflow: 'hidden', minWidth: 64, cursor: 'pointer' }}
                        onClick={e => {
                            e.preventDefault();
                        }}
                        className='mr-6'
                    >
                        {<img src={order?.variant_image || ''} style={{ width: 64, height: 64, objectFit: 'contain' }} />}
                    </div>
                    <div className="w-100">
                        {!!order?.is_gift && (
                            <div className="d-flex align-items-center">
                                <div style={{ border: '1px solid #FF0000', width: 'max-content', marginBottom: '3px', padding: '5px', borderRadius: '3px' }}>
                                    <span style={{ color: '#FF0000' }}> {formatMessage({ defaultMessage: 'Quà tặng' })}</span>
                                </div>
                                {!order?.ref_product_id && <OverlayTrigger
                                    overlay={
                                        <Tooltip>
                                            {order?.gift_logic_source}
                                        </Tooltip>
                                    }
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
                                        <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                                    </svg>
                                </OverlayTrigger>}
                            </div>
                        )}
                        <InfoProduct
                            name={order?.product_name}
                            sku={order?.variant_sku}
                            url={() => window.open(dataProductByPk?.scGetProduct?.ref_url || '', '_blank')}
                            productOrder={true}
                        />
                        {!!order?.variant_name && (
                            <div>
                                {formatMessage({ defaultMessage: 'Phân loại' })}: {order?.variant_name || ''}
                            </div>
                        )}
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
    )
});

export default OrderDetailRow;