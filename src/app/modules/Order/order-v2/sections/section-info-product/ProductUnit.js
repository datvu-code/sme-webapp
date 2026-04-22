import { useFormikContext } from 'formik'
import React, { useEffect, useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper'
import { useOrderContext } from '../../OrderV2Context'
import { ORDER_V2_KEYS, STORE_OFFLINE, STORE_ONLINE, key_discount, key_price, key_quantity, key_raw, key_unit } from '../../scripts'
import { EmptyProductIcon } from '../../Icon'
import ModalScAddVariants from './ModalScAddVariants'
import ModalSmeAddVariants from './ModalSmeAddVariants'
import ProductTableOffline from './ProductTableOffline'
import ProductTableOnline from './ProductTableOnline'
import { getWeight } from '../../helpers'
import { useOrderScript } from '../../OrderV2Script'
import useOrderV2 from '../../useOrderV2'

const DEFAULT_QUANTITY = 1
const ProductUnit = () => {
    const { formatMessage } = useIntl()
    const { setValues, values, setFieldValue } = useFormikContext()
    const { setVariantsOrder, variantsOrder, isAutoRouting, variantsGift, setVariantsGift } = useOrderContext()
    const [showAddVariants, setShowAddVariants] = useState('');
    const [showAddGifts, setShowAddGifts] = useState(false);
    const { scripts } = useOrderScript()
    const { clearLogistic } = useOrderV2()
    const add_variant_disable = !!scripts.add_variant_disable
    const add_gift_disable = !!scripts.add_gift_disable

    const loadingProduct = false;
    const items = useMemo(() => { return [...variantsOrder, ...variantsGift] }, [variantsGift, variantsOrder])

    const onChangeItems = (_items, add = false) => {
        const hasCaculateLogisticWeight = _items?.every(item => !!getWeight(item));
        let totalVariantWeight = 0;
        if (hasCaculateLogisticWeight) {
            totalVariantWeight = _items?.reduce((result, value) => {
                // console.log(getWeight(value));
                const weightVariant = (getWeight(value) / 1000) * (add ? DEFAULT_QUANTITY : values[key_quantity(value?.variant?.is_gift, value?.variant?.id)]);
                result += weightVariant;
                return result;
            }, 0)
        }
        const __ = Number(totalVariantWeight.toFixed(2));
        setFieldValue("package_weight_step2", __);
        // setFieldValue('service_logistic', null); // clear dịch vụ đã chọn
        // setFieldValue('reCaculateFee', true); // hiện lại nút tính phí vận chuyển
        // setFieldValue("insuranceFee", null)
        // enableTrigger.current = true
        clearLogistic(setFieldValue, values)
    }

    const addVariantOrder = (variants, is_gift = false) => {
        setFieldValue('__changed__', true)
        if (is_gift) setVariantsGift([...variantsGift, ...variants])
        else setVariantsOrder([...variantsOrder, ...variants]);
        const _values = { ...values };
        (variants || []).forEach(variant => {
            key_price(is_gift, variant?.variant?.id)
            _values[key_price(is_gift, variant?.variant?.id)] = is_gift ? 0 : (variant?.variant?.price || 0)
            _values[key_discount(is_gift, variant?.variant?.id)] = 0
            _values[key_unit(is_gift, variant?.variant?.id)] = OPTIONS_UNIT[0]
            _values[key_quantity(is_gift, variant?.variant?.id)] = DEFAULT_QUANTITY
        })
        setValues(_values)
        onChangeItems([...variantsOrder, ...variantsGift, ...variants], true)
    }

    const onDeleteVariant = (_id, _is_gift) => {
        let _variants = variantsOrder
        let _gifts = variantsGift
        if (_is_gift) {
            _gifts = _gifts.filter(item => item?.variant?.id != _id)
            setVariantsGift(_gifts);
        }
        else {
            _variants = _variants.filter(item => item?.variant?.id != _id)
            setVariantsOrder(_variants);
        }
        const newValues = { ...values };
        Object.keys(newValues).forEach(key => {
            if (key.startsWith(key_raw(_is_gift, _id))) delete newValues[key]
        });
        setValues(newValues);
        onChangeItems([..._variants, ..._gifts])
    }

    const store = useMemo(() => {
        return values[ORDER_V2_KEYS.store]
    }, [values[ORDER_V2_KEYS.store]])

    const disableAddGift = !store || !!add_gift_disable
    const disableAddVariant = !store || !!add_variant_disable

    return (
        <>
            <div className='py-4 w-100 d-flex justify-content-between'>
                <div className="input-icon" style={{ width: '50%' }}>
                </div>
                <div>
                    <button className='btn text-primary border-primary mr-4'
                        disabled={disableAddGift}
                        onClick={() => {
                            if (!disableAddGift)
                                setShowAddGifts(true)
                        }}>
                        {formatMessage({ defaultMessage: "Thêm quà" })}
                    </button>
                    <button className='btn btn-primary'
                        disabled={disableAddVariant}
                        onClick={() => {
                            if (!disableAddVariant)
                                setShowAddVariants(store?.sale_type)
                        }}>
                        {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                    </button>
                </div>
            </div>

            <div style={{ position: 'relative' }}>
                {loadingProduct && (
                    <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                        <span className="spinner spinner-primary" />
                    </div>
                )}

                {!items?.length ?
                    <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                        <EmptyProductIcon />
                        <span className='mt-4' style={{ fontStyle: "italic" }}>{
                            (!values?.channel || !store) ?
                                <>{formatMessage({ defaultMessage: 'Vui lòng chọn ' })} &nbsp;
                                    <strong>{[...(!values?.channel ? ["Kênh bán"] : []), ...(!store ? ["Gian hàng"] : [])].join(", ")}</strong>&nbsp;
                                    {formatMessage({ defaultMessage: "để thêm sản phẩm" })}
                                </> :
                                formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' })
                        }</span>
                    </div> : store?.sale_type == STORE_OFFLINE ?
                        <ProductTableOffline
                            variantsOrder={variantsOrder}
                            variantsGift={variantsGift}
                            onDeleteVariant={onDeleteVariant}
                        /> : store?.sale_type == STORE_ONLINE ?
                            <ProductTableOnline
                                variantsOrder={variantsOrder}
                                variantsGift={variantsGift}
                                onDeleteVariant={onDeleteVariant}
                            /> : <></>
                }
            </div>

            {showAddVariants == STORE_OFFLINE && <ModalSmeAddVariants
                show={showAddVariants}
                onHide={() => setShowAddVariants('')}
                items={variantsOrder}
                currentNumberVariant={variantsGift?.length || 0}
                onAddVariantsOrder={(variants) => {
                    addVariantOrder(variants)
                }}
                is_auto_routing={isAutoRouting}
            />}

            {showAddVariants == STORE_ONLINE && <ModalScAddVariants
                show={showAddVariants}
                onHide={() => setShowAddVariants('')}
                items={variantsOrder?.map(_ => _?.variant)} // cấp variant này là được tiền xử lý còn vào bên trong thì sẽ dùng đến data của variant
                store={store}
                currentNumberVariant={variantsGift?.length || 0}
                onAddVariantsOrder={(variants) => {
                    addVariantOrder(variants)
                }}
            />}

            {showAddGifts && <ModalSmeAddVariants
                show={showAddGifts}
                addGift={true}
                onHide={() => setShowAddGifts(false)}
                items={variantsGift}
                currentNumberVariant={variantsOrder?.length || 0}
                onAddVariantsOrder={(variants) => {
                    addVariantOrder(variants, true)
                }}
                is_auto_routing={isAutoRouting}
            />}
        </>
    )
}

export default ProductUnit