import React, { memo, useMemo } from 'react'
import _ from 'lodash'
import dayjs from 'dayjs'
import InfoProduct from '../../../../components/InfoProduct';
import { useIntl } from 'react-intl';
import { Checkbox, Alert } from '../../../../ui/common';
import StatusBadge from '../../../../ui/common/StatusBadge';

export default memo(({
    setProducts,
    isSelected,
    stores,
    job_stock,
    dataScWareHouse }) => {
    let hasAttribute = job_stock.scProduct.variantAttributeValues?.length > 0;
    const { formatMessage } = useIntl()
    let assetUrl = useMemo(() => {
        if (!job_stock?.scProduct?.productAssets) {
            return null;
        }
        try {
            let imgOrigin = (job_stock.scProduct.productAssets || []).find(_asset => _asset.type == 4)
            if (!!imgOrigin && !!imgOrigin.template_image_url) {
                return imgOrigin.sme_url || imgOrigin.ref_url
            }
            let _asset = _.minBy(job_stock.scProduct.productAssets?.filter(_asset => _asset.type == 1), 'position')
            if (!!_asset) {
                return _asset.sme_url || _asset.ref_url
            }
            return null
        } catch (error) {
            return null
        }
    }, [job_stock?.scProduct?.productAssets])

    const imgProduct = useMemo(() => {
        if (hasAttribute) {
            let _asset = null
            let _sc_product_attributes_value = !!job_stock?.sc_product_variant?.sc_product_attributes_value ? JSON.parse(job_stock?.sc_product_variant?.sc_product_attributes_value) : null;
            let _variantAttributeValue = job_stock?.scProduct?.variantAttributeValues?.find(_value => {
                return _value?.scVariantValueAssets?.length > 0 && _sc_product_attributes_value?.some(_v => _v == _value?.ref_index)
            })
            if (!!_variantAttributeValue) {
                _asset = _variantAttributeValue?.scVariantValueAssets?.[0]
            }
            return <img
                src={_asset?.sme_url || assetUrl}
                style={{ width: 60, height: 60, objectFit: 'contain' }} />
        } else {
            return <img
                src={assetUrl}
                style={{ width: 60, height: 60, objectFit: 'contain' }} />
        }
    })

    const scWarehouse = useMemo(() => {
        return dataScWareHouse?.scGetWarehouses?.find(wh => wh?.id == job_stock?.sc_warehouse_id) || {}
    }, [dataScWareHouse, job_stock])

    const selectStore = useMemo(() => stores?.find((store => store.id == job_stock?.scProduct?.store_id)), [stores, job_stock])

    return <>
        <tr style={{ borderBottom: 'none' }}>
            <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}>
                <div className='d-flex'>
                    <div style={{ verticalAlign: 'top' }}>
                        <Checkbox
                            size="checkbox-md"
                            isSelected={isSelected}
                            onChange={() => {
                                if (isSelected) {
                                    setProducts(prev => prev.filter(_id => _id.id != job_stock?.id))
                                } else {
                                    setProducts(prev => prev.concat([job_stock]))
                                }
                            }}
                        />
                    </div>
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 2 }}>
                        <div style={{
                            backgroundColor: '#F7F7FA',
                            width: 60, height: 60,
                            borderRadius: 8,
                            overflow: 'hidden',
                            minWidth: 60,
                            cursor: 'pointer'
                        }}
                            onClick={e => {
                                e.preventDefault();
                                window.open(`/product-stores/edit/${job_stock?.scProduct?.id}`, '_blank')
                            }}
                            className='mr-6'
                        >
                            {imgProduct}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <InfoProduct
                                name={job_stock?.scProduct?.name}
                                sku={job_stock?.sc_product_variant?.sku}
                                url={`/product-stores/edit/${job_stock?.scProduct?.id}`}
                            />
                            <div>{formatMessage({ defaultMessage: "Phân loại: " })}&nbsp;{job_stock?.sc_product_variant?.name || "--"}</div>
                            <div className='d-flex align-items-center mt-2'>
                                <span><img style={{ width: '20px', height: '20px', marginRight: '4px' }} src={selectStore?.url}></img></span>
                                <span>{selectStore?.name}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <b>{job_stock.stock}</b>
            </td>
            <td> {scWarehouse?.warehouse_name || '--'}</td>
            <td>
                {job_stock.sync_type == 1 ? formatMessage({ defaultMessage: 'Đẩy tự động' }) : formatMessage({ defaultMessage: 'Đẩy thủ công' })}
            </td>
            <td>
                <StatusBadge
                    type={job_stock.synced_status == 1 ? 'success' : 'error'}
                    label={job_stock.synced_status == 1 ? formatMessage({ defaultMessage: 'Thành công' }) : formatMessage({ defaultMessage: 'Thất bại' })}
                />
            </td>
            <td>
                {dayjs(job_stock.synced_at).format('DD/MM/YYYY[\n]HH:mm')}
            </td>
        </tr>
        {job_stock?.synced_error_msg && (
            <tr>
                <td colSpan={6} className="tw-px-0 tw-pt-2 tw-pb-4">
                    <Alert
                        type="error"
                        message={`${formatMessage({ defaultMessage: 'Lỗi' })}: ${job_stock.synced_error_msg}`}
                        className="tw-rounded-none tw-border-0 tw-border-t tw-border-solid tw-border-line"
                    />
                </td>
            </tr>
        )}
    </>
})