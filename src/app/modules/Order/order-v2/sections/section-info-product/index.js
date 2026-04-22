import { useFormikContext } from 'formik'
import React, { useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper'
import { EmptyProductIcon } from '../../Icon'
import { CancelWMSAlert } from '../../ModalAlert'
import { useOrderContext } from '../../OrderV2Context'
import { useOrderScript } from '../../OrderV2Script'
import { getWeight } from '../../helpers'
import { ORDER_V2_KEYS, STORE_OFFLINE, STORE_ONLINE, key_discount, key_price, key_quantity, key_unit, key_raw, key_voucher_product, key_voucher_order } from '../../scripts'
import useOrderV2 from '../../useOrderV2'
import { useToasts } from 'react-toast-notifications'
import CheckoutUnit from './CheckoutUnit'
import ModalScAddVariants from './ModalScAddVariants'
import ModalSmeAddVariants from './ModalSmeAddVariants'
import ProductTableOffline from './ProductTableOffline'
import ProductTableOnline from './ProductTableOnline'
import WarehouseUnit from './WarehouseUnit'
import ActionOrderView from './ActionOrderView'

const DEFAULT_QUANTITY = 1
const SectionInfoProductV2 = () => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [alert, setAlert] = useState(null)
    const [showAddVariants, setShowAddVariants] = useState('');
    const [showAddGifts, setShowAddGifts] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const { setVariantsOrder, variantsOrder, isAutoRouting, variantsGift, setVariantsGift, action: actionFromContext, optionsSmeWarehouse, setIsRecalculateCod } = useOrderContext()
    const { scripts, setUpdatePackage } = useOrderScript()

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => { setIsCopied(false) }, 1500)
    };
    const { clearLogistic, verifyPromotion } = useOrderV2()
    const pack_id_cancel_wms = scripts?.show_button_cancel_wms;
    const { setValues, values, setFieldValue } = useFormikContext()
    const add_variant_disable = !!scripts.add_variant_disable
    const add_gift_disable = !!scripts.add_gift_disable
    const isView = scripts?.is_view


    const store = useMemo(() => {
        return values[ORDER_V2_KEYS.store]
    }, [values[ORDER_V2_KEYS.store]])

    const disableAddGift = !store || !!add_gift_disable
    const disableAddVariant = !store || !!add_variant_disable
    const items = useMemo(() => { return [...variantsOrder, ...variantsGift] }, [variantsGift, variantsOrder])

    const addVariantOrder = (variants, is_gift = false) => {
        setFieldValue('__changed__', true)
        if (is_gift) setVariantsGift([...variantsGift, ...variants])
        else setVariantsOrder([...variantsOrder, ...variants]);
        const _values = { ...values };
        (variants || []).forEach(variant => {
            const orderItemId = variant?.id; 
            key_price(is_gift, variant?.variant?.id, orderItemId)
            _values[key_price(is_gift, variant?.variant?.id, orderItemId)] = is_gift ? 0 : (variant?.variant?.price || 0)
            _values[key_discount(is_gift, variant?.variant?.id, orderItemId)] = 0
            _values[key_unit(is_gift, variant?.variant?.id, orderItemId)] = OPTIONS_UNIT[0]
            _values[key_quantity(is_gift, variant?.variant?.id, orderItemId)] = DEFAULT_QUANTITY
        })
        setValues(_values)
        if (!is_gift && scripts.enable) {
            verifyPromotion(
                [...variantsOrder, ...variants],
                setFieldValue,
                _values,
                values[key_voucher_product],
                values[key_voucher_order],
            ).then(() => {
                // Đợi verify promotion xong thì mới tính lại cod
                setIsRecalculateCod(true)
            })
        } else {
            setIsRecalculateCod(true)
        }
        onChangeItems([...variantsOrder, ...variantsGift, ...variants], true)
    }

    const onChangeItems = (_items, add = false) => {
        const hasCaculateLogisticWeight = _items?.every(item => !!getWeight(item));
        let totalVariantWeight = 0;
        if (hasCaculateLogisticWeight) {
            totalVariantWeight = _items?.reduce((result, value) => {
                const orderItemId = value?.id;
                const weightVariant = (getWeight(value) / 1000) * (add ? DEFAULT_QUANTITY : values[key_quantity(value?.variant?.is_gift, value?.variant?.id, orderItemId)]);
                result += weightVariant;
                return result;
            }, 0)
        }
        const __ = Number(totalVariantWeight.toFixed(2));
        setFieldValue(ORDER_V2_KEYS.package_weight_step2, __);
        clearLogistic(setFieldValue, values)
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
            if (scripts.enable)
                verifyPromotion(
                    _variants,
                    setFieldValue,
                    values,
                    values[key_voucher_product],
                    values[key_voucher_order],
                )
        }
        const newValues = { ...values };
        Object.keys(newValues).forEach(key => {
            if (key.startsWith(key_raw(_is_gift, _id))) delete newValues[key]
        });
        setValues(newValues);
        onChangeItems([..._variants, ..._gifts])
        setIsRecalculateCod(true)
    }

    return (<Card>
        <CardBody>
            <div className='row px-3 d-flex align-items-center justify-content-between'>
                <h5>{formatMessage({ defaultMessage: "Thông tin sản phẩm" })}</h5>
                <div className='d-flex align-items-center'>
                    {scripts.edit && !isView && (
                        <span className='pr-4'>
                            {formatMessage({ defaultMessage: "Mã kiện hàng: " })}
                            <strong>{scripts.system_package_number || "--"}</strong>
                        </span>
                    )}
                    {isView ? (
                        <ActionOrderView
                            disableAddGift={disableAddGift}
                            setShowAddGifts={setShowAddGifts} />
                    ) : !!pack_id_cancel_wms ? (
                        <button className='btn btn-secondary w-100px py-2' onClick={() => {
                            setAlert(true)
                        }}>
                            {formatMessage({ defaultMessage: "Sửa" })}
                        </button>
                    ) : (
                        <>
                            <button className='btn btn-secondary mr-4 py-2'
                                disabled={disableAddGift}
                                onClick={() => {
                                    if (!disableAddGift)
                                        setShowAddGifts(true)
                                }}>
                                {formatMessage({ defaultMessage: "Thêm quà" })}
                            </button>
                            <button className='btn text-primary border-primary py-2'
                                disabled={disableAddVariant}
                                onClick={() => {
                                    if (!disableAddVariant)
                                        setShowAddVariants(store?.sale_type)
                                }}>
                                {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                            </button>
                        </>
                    )}
                </div>
            </div>
            <WarehouseUnit />
            <div style={{ position: 'relative' }}>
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
            <CheckoutUnit />
        </CardBody>
        {!!alert && <CancelWMSAlert
            isAlert={alert}
            packageId={pack_id_cancel_wms}
            showAlert={setAlert}
            onHide={(res) => {
                if (!!res)
                    setUpdatePackage(res)
                setAlert(null)
            }}
        />}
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

    </Card>
    )
}

export default SectionInfoProductV2