import { Field, useFormikContext } from 'formik'
import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import { InputVertical } from '../../../../../../_metronic/_partials/controls'
import { InputSelectAddons } from '../../../../../../_metronic/_partials/controls/forms/InputSelectAddons'
import { formatNumberToCurrency } from '../../../../../../utils'
import { OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper'
import { check_invalid, get_price, getWeight } from '../../helpers'
import { ORDER_V2_KEYS, key_discount, key_price, key_quantity, key_unit, key_voucher_order, key_voucher_product } from '../../scripts'
import { ItemProduct, ItemScProduct } from './ItemProduct'
import { useOrderScript } from '../../OrderV2Script'
import useOrderV2 from '../../useOrderV2'
import { useToasts } from 'react-toast-notifications'
import ActionColumn from './ActionColumn'
import OrderStepColumn from './OrderStepColumn'
import { useOrderContext } from '../../OrderV2Context'

const getGridStyle = (isView) => {
    if (isView) {
        return {
            display: "grid",
            gridTemplateColumns: "27fr 23fr 17fr 10fr 13fr 15fr 3fr"
        }
    }
    return {
        display: "grid",
        gridTemplateColumns: "27fr 23fr 17fr 10fr 13fr 5fr"
    }
}
const ProductTableOnline = ({ variantsOrder, variantsGift, onDeleteVariant }) => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const { scripts } = useOrderScript()
    const isView = scripts?.is_view
    const { clearLogistic, verifyPromotion } = useOrderV2()
    const { addToast } = useToasts()
    const { setIsRecalculateCod } = useOrderContext()
    const items = useMemo(() => {
        return [...variantsOrder, ...variantsGift]
    }, [variantsOrder, variantsGift])
    const add_gift_disable = !!scripts.add_gift_disable
    const [hasCaculateLogisticWeight, dataFiltered] = useMemo(() => {
        return [
            items?.every(item => !!getWeight(item)),
            items?.map(variant => {
                if (variant?.variant?.is_gift) {
                    return {
                        ...variant,
                        variant: {
                            ...variant.variant,
                            price: 0
                        }
                    }
                }
                return variant
            })
        ];
    }, [items])

    const onChangeValueProduct = (v_id, _value, _field, is_gift, oldValue, invalid, orderItemId) => {
        if (_field == key_quantity(is_gift, v_id, orderItemId)) {
            if (!hasCaculateLogisticWeight) setFieldValue(ORDER_V2_KEYS.package_weight_step2, 0);
            if (hasCaculateLogisticWeight) {
                const totalVariantWeight = items?.reduce((result, value) => {
                    const _variant = value?.variant;
                    const _w = getWeight(value) / 1000
                    const orderItemId = value?.id; 
                    const weightVariant = _w * (_variant?.id == v_id && (!!_variant?.is_gift == !!is_gift) ? _value : (values[key_quantity(_variant?.is_gift, _variant?.id, orderItemId)] || 0));
                    result += weightVariant;
                    return result;
                }, 0)
                const __ = Number(totalVariantWeight.toFixed(2));
                setFieldValue(ORDER_V2_KEYS.package_weight_step2, __);
            }
        }
        clearLogistic(setFieldValue, values)
        if (!is_gift && scripts.enable) {
            verifyPromotion(
                variantsOrder,
                setFieldValue,
                {
                    ...values,
                    [_field]: +_value
                },
                values[key_voucher_product],
                values[key_voucher_order],
            ).then(() => {
                // Đợi verify promotion xong thì mới tính lại cod
                setIsRecalculateCod(true)
            })
        }
        if (!!invalid) {
            setFieldValue(_field, oldValue);
            addToast(formatMessage({ defaultMessage: "Giá trị vừa nhập khiến Thành tiền không hợp lệ" }), { appearance: "error" })
        }
    }

    const voucher_product = useMemo(() => {
        return values[key_voucher_product]
    }, [values[key_voucher_product]])

    const getApplyItem = (voucher, sme_variant_id_linked) => {
        if (!voucher) return null;
        const _applyItem = voucher?.apply_items?.find(item => item?.sme_product_variant_id == sme_variant_id_linked)
        if (!_applyItem) return null;
        return {
            code: voucher?.code,
            discount_price: _applyItem?.discount_price
        }
    }

    const gridStyle = useMemo(() => getGridStyle(isView), [isView])

    return <>
        <div className='' style={{ ...gridStyle, border: "1px solid #ececec" }}>
            <div className='p-3'>
                {formatMessage({ defaultMessage: 'Hàng hóa sàn' })}
            </div>
            <div className='p-3'>
                {formatMessage({ defaultMessage: 'Hàng hóa kho' })}
            </div>
            <div className='p-3'>
                {formatMessage({ defaultMessage: 'Đơn giá' })}
            </div>
            <div className='p-3' style={{ textAlign: "center" }}>
                {formatMessage({ defaultMessage: 'Số lượng' })}
            </div>
            <div className='p-3 text-right'>
                {formatMessage({ defaultMessage: 'Thành tiền' })}
            </div>
            {isView && (
                <div className='p-3 text-center'>
                    {formatMessage({ defaultMessage: 'Trạng thái tồn' })}
                </div>
            )}
            {!isView && (<div className='p-2'><></></div>)}
            {isView && (
                <div className='p-3 text-center'>
                </div>
            )}

        </div>

        <div style={{ border: "1px solid #ececec", maxHeight: 500, overflow: "scroll" }}>
            {dataFiltered.map((record, index) => {
                const variant = record?.variant
                const isSc = !!record?.is_sc
                const isRef = !!record?.is_ref
                const sme_variant = isSc ? record?._sme_variant_linked : variant; // quà là hàng hoá kho, đang merge cùng hàng hoá sàn (có chứa _sme_variant_linked là hàng hoá kho tương ứng) nên cần làm như này
                const _is_gift = sme_variant?.is_gift
                const _id = isRef ? variant?.ref_id : variant?.id

                const disablePrice = _is_gift || scripts.price_disable
                const disableQuantity = _is_gift ? add_gift_disable : scripts.quantity_disable
                const disableUnit = _is_gift ? add_gift_disable : scripts.unit_disable
                const disableDiscount = _is_gift || scripts.discount_disable
                const disableDelete = _is_gift ? add_gift_disable : scripts.delete_disable

                // const [variantDiscountUnit, variantPrice, variantQuantity, variantDiscount] = [
                //     values[key_unit(_is_gift, _id)],
                //     values[key_price(_is_gift, _id)],
                //     values[key_quantity(_is_gift, _id)],
                //     values[key_discount(_is_gift, _id)],
                // ]
                let price = get_price(values, _id, _is_gift, record?.id);
                const applyItem = getApplyItem(voucher_product, sme_variant?.id)
                // if (variantDiscountUnit?.value) {
                //     price = variantQuantity * (variantPrice - Math.round((variantDiscount * variantPrice) / 100))
                // } else {
                //     price = variantQuantity * (variantPrice - variantDiscount)
                // };
                price -= (applyItem?.discount_price || 0)
                return (
                    <div style={{ ...gridStyle, borderTop: "1px solid #ececec" }}>
                        <div className='p-3'>
                            {!_is_gift && <ItemScProduct variant={variant} applyItem={applyItem} />}
                        </div>
                        <div className='p-3'>
                            <ItemProduct variant={sme_variant} is_gift={_is_gift} isParent={true} showImage={false} orderItemId={record?.id} id={_id}/>
                        </div>
                        <div className='p-3'>
                            <Field
                                name={key_price(_is_gift, _id, record?.id)}
                                values={0}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: 'Nhập đơn giá' })}
                                label={""}
                                type="number"
                                disabled={disablePrice} // chờ duyệt / chờ đóng gói / đang đóng gói / chờ lấy hàng // 3171
                                nametxt={"--"}
                                required
                                customFeedbackLabel={' '}
                                addOnRight={'đ'}
                                onFocusChangeValue={(v) => {
                                    const oldValue = +values[key_price(_is_gift, _id, record?.id)]
                                    const invalid = check_invalid(_is_gift, values, key_price(_is_gift, _id, record?.id), _id, +v, record?.id)
                                    onChangeValueProduct(_id, v, key_price(_is_gift, _id, record?.id), !!_is_gift, oldValue, invalid, record?.id)
                                }}
                            />
                            <div className='p-1' />
                            <Field
                                name={key_discount(_is_gift, _id, record?.id)}
                                component={InputSelectAddons}
                                addOnRight="đ"
                                disabled={disableDiscount}
                                disableUnit={disableUnit}
                                unitOptions={OPTIONS_UNIT}
                                keyUnit={key_unit(_is_gift, _id, record?.id)}
                                label={formatMessage({ defaultMessage: "Chiết khấu" })}
                                required={false}
                                customFeedbackLabel={' '}
                                onChange={(v) => {
                                    const oldValue = +values[key_discount(_is_gift, _id, record?.id)]
                                    const invalid = check_invalid(_is_gift, values, key_discount(_is_gift, _id, record?.id), _id, +v, record?.id)
                                    onChangeValueProduct(_id, v, key_discount(_is_gift, _id, record?.id), !!_is_gift, oldValue, invalid)
                                }}
                            />
                        </div>
                        <div className='p-3'>
                            <Field
                                name={key_quantity(_is_gift, _id, record?.id)}
                                component={InputVertical}
                                label={''}
                                required={false}
                                type="number"
                                disabled={disableQuantity}
                                style={{ textAlign: 'center', background: '#F7F7FA', border: 'none', }}
                                placeholder="--"
                                customFeedbackLabel={' '}
                                onFocusChangeValue={(v) => {
                                    const oldValue = +values[key_quantity(_is_gift, _id, record?.id)]
                                    const invalid = check_invalid(_is_gift, values, key_quantity(_is_gift, _id, record?.id), _id, +v, record?.id)
                                    onChangeValueProduct(_id, +v, key_quantity(_is_gift, _id, record?.id), !!_is_gift, oldValue, invalid, record?.id)
                                }}
                            />
                        </div>
                        <div className='p-3 text-right' style={{ lineHeight: "40px" }}>
                            <span>{formatNumberToCurrency(Number(price))}đ</span>
                        </div>
                        {isView && (
                            <OrderStepColumn record={record} />
                        )}
                        {!isView && <div className='p-3' style={{ lineHeight: "40px" }}>
                            {!disableDelete && <i
                                className="fas fa-trash-alt"
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                    onDeleteVariant(_id, _is_gift)
                                }}
                            />}
                        </div>}
                        {isView && (
                            <ActionColumn
                                record={record}
                            />
                        )}
                    </div>
                )
            })}
        </div>
    </>
}


export default ProductTableOnline