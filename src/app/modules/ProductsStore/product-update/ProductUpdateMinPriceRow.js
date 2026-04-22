import { Field, useFormikContext } from "formik";
import React, { Fragment, memo, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Checkbox, InputVertical } from "../../../../_metronic/_partials/controls";
import InfoProduct from '../../../../components/InfoProduct';
import { formatNumberToCurrency } from "../../../../utils";
import Select from "react-select";
const ProductUpdateMinPriceRow = ({ product, _key, onRemoveProduct, disabledAction = false, minPriceIds, setMinPriceIds, store }) => {
    const { setFieldValue, values, errors } = useFormikContext();
    const { formatMessage } = useIntl();
    const OPT = [{ label: "đ", value: 1 }, { label: "%", value: 0 }]
    const assetImage = useMemo(
        () => {
            try {
                let imgOrigin = (product?.productAssets || []).find(_asset => _asset.type == 4)
                return !!imgOrigin && !!imgOrigin.template_image_url ? imgOrigin : (product?.productAssets || []).filter(_asset => _asset.type == 1)[0];
            } catch (error) {
                return null;
            }
        }, [product]
    );

    const isSelected = minPriceIds.some(_id => _id.id == product.id)

    const renderInforVariant = (variant) => {
        return (
            <Fragment>
                <td style={{ verticalAlign: 'top', border: 'none', borderBottom: '0.5px solid #cbced4', borderTop: '0.5px solid #cbced4' }}>
                    <div className="d-flex flex-column">
                        <span className='mb-1'>
                            <InfoProduct
                                name={''}
                                sku={variant?.sku}
                                url={`#`}
                            />
                        </span>
                        <span className='text-secondary-custom fs-12'>
                            {product?.variantAttributeValues?.length > 0 ? variant?.name?.replaceAll(' + ', ' - ') : ''}
                        </span>
                    </div>
                </td>
                <td style={{ verticalAlign: 'top', border: 'none', borderBottom: '0.5px solid #cbced4', borderTop: '0.5px solid #cbced4' }}>
                    <span className={`d-flex align-items-start`}>
                        {formatNumberToCurrency(variant?.price)}đ
                    </span>
                </td>
                <td style={{ verticalAlign: 'top', border: 'none', borderBottom: '0.5px solid #cbced4', borderTop: '0.5px solid #cbced4' }}>
                    <div className="d-flex">
                        {values[`variant-${product?.id}-${variant?.id}-discount-type`] == 0 &&
                            <span className={`d-flex align-items-start`}>
                                <Field
                                    name={`variant-${product?.id}-${variant?.id}-discount-percent`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập giảm giá" })}
                                    label={""}
                                    type="number"
                                    nameTxt={"--"}
                                    customFeedbackLabel={' '}
                                    onFocusChangeValue={(value) => {
                                        if (value == '' || value < 0 || value > 100) {
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-discount-value`, '')
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-priceMinimum`, '')
                                        }
                                        else {
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-discount-value`, variant?.price * value / 100)
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-priceMinimum`, Math.ceil(variant.price * (1 - value / 100)))
                                        }
                                    }}
                                />
                            </span>}
                        {values[`variant-${product?.id}-${variant?.id}-discount-type`] == 1 &&
                            <span className={`d-flex align-items-start`}>
                                <Field
                                    name={`variant-${product?.id}-${variant?.id}-discount-value`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập giảm giá" })}
                                    label={""}
                                    type="number"
                                    nameTxt={"--"}
                                    customFeedbackLabel={' '}
                                    onFocusChangeValue={(value) => {
                                        if (value == '' || value < 0 || value > variant?.price) {
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-discount-percent`, '')
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-priceMinimum`, '')
                                        }
                                        else {
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-discount-percent`, Math.ceil((value / variant?.price) * 100))
                                            setFieldValue(`variant-${product?.id}-${variant?.id}-priceMinimum`, variant?.price - value)
                                        }
                                    }}
                                />
                            </span>}
                        <Select
                            options={OPT}
                            styles={{
                                padding: 0,
                                indicatorSeparator: () => null,
                                control: () => ({
                                    display: "flex",
                                }),
                                container: (baseStyles, state) => ({
                                    ...baseStyles,
                                    background: "rgb(247, 247, 250)"
                                })
                            }}
                            value={OPT.find(_ => _.value == values[`variant-${product?.id}-${variant?.id}-discount-type`])}
                            onChange={(value) => {
                                setFieldValue(`variant-${product?.id}-${variant?.id}-discount-type`, +value.value)
                            }}
                        />
                    </div>
                </td>
                <td style={{ verticalAlign: 'top', border: 'none', borderBottom: '0.5px solid #cbced4', borderTop: '0.5px solid #cbced4' }}>
                    <span className="d-flex flex-column align-items-center">
                        <Field
                            name={`variant-${product?.id}-${variant?.id}-priceMinimum`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập giá tối thiếu" })}
                            label={""}
                            type="number"
                            isFieldStock
                            nameTxt={""}
                            required
                            customFeedbackLabel={' '}
                            addOnRight={''}
                            onFocusChangeValue={(value) => {
                                if (value == '' || value < 0 || value > variant?.price) {
                                    setFieldValue(`variant-${product?.id}-${variant?.id}-discount-percent`, '')
                                    setFieldValue(`variant-${product?.id}-${variant?.id}-discount-value`, '')
                                }
                                else {
                                    setFieldValue(`variant-${product?.id}-${variant?.id}-discount-percent`, Math.ceil(((variant?.price - value) / variant?.price) * 100))
                                    setFieldValue(`variant-${product?.id}-${variant?.id}-discount-value`, variant?.price - value)
                                }
                            }}
                        />
                    </span>
                </td>
            </Fragment>
        )
    }

    return (
        <>
            <tr
                key={_key}
                style={{ borderBottom: '1px solid #D9D9D9' }}
            >
                <td style={{ verticalAlign: 'top', borderRight: 'none' }} rowSpan={product?.productVariants?.length}>
                    <Checkbox
                        inputProps={{ 'aria-label': 'checkbox', }}
                        isSelected={isSelected}
                        onChange={(e) => {
                            if (isSelected) {
                                setMinPriceIds(prev => prev.filter(_id => _id.id != product.id))
                            } else {
                                setMinPriceIds(prev => prev.concat([product]))
                            }
                        }}
                    />
                </td>
                <td style={{ verticalAlign: 'top' }} rowSpan={product?.productVariants?.length}>
                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <div
                            style={{
                                backgroundColor: '#F7F7FA',
                                width: 60, height: 60,
                                borderRadius: 8,
                                overflow: 'hidden',
                                minWidth: 60
                            }}
                            className='mr-6 cursor-pointer'
                            onClick={e => {
                                e.preventDefault();
                                window.open(`/product-stores/edit/${product.id}`, '_blank')
                            }}
                        >
                            {
                                !!assetImage && <img src={assetImage?.sme_url}
                                    style={{ width: 60, height: 60, objectFit: 'contain' }} />
                            }
                        </div>
                        <div className="d-flex flex-column">
                            <InfoProduct
                                name={product?.name}
                                sku={product?.sku}
                                url={`/product-stores/edit/${product.id}`}
                            />

                            <span className="d-flex align-items-center" >
                                <img
                                    style={{ width: 20, height: 20 }}
                                    src={store?.logo}
                                    className="mr-2"
                                />
                                <span >{store?.label}</span>
                            </span>
                        </div>
                    </div>
                </td>
                {renderInforVariant(product?.productVariants?.[0])}
                <td rowSpan={product?.productVariants?.length} className="text-center" style={{ verticalAlign: 'top' }}>
                    <i
                        className="fas fa-trash-alt"
                        style={{ color: 'red', cursor: disabledAction ? 'not-allowed' : 'pointer' }}
                        onClick={() => {
                            if (disabledAction) return;

                            setFieldValue('__changed__', true);
                            onRemoveProduct(product?.id);
                        }}
                    />
                </td>
            </tr>
            {product?.productVariants?.slice(1, product?.productVariants?.length)?.map(
                (_variant, idx) => <tr key={idx}>
                    {renderInforVariant(_variant)}
                </tr>
            )}
        </>
    )
};

export default memo(ProductUpdateMinPriceRow);
