import { Field, useFormikContext } from 'formik'
import React, { useMemo, useState } from 'react'
import { ReSelectConfirmVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectConfirmVertical'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import { OPTIONS_ROUTING } from '../../../order-manual/OrderManualHelper'
import { useOrderContext } from '../../OrderV2Context'
import { useOrderScript } from '../../OrderV2Script'
import { getDefaultWh } from '../../helpers'
import { ORDER_V2_KEYS, STORE_OFFLINE, STORE_ONLINE, key_voucher_order, key_voucher_product } from '../../scripts'
import { ClearedAlert } from '../../ModalAlert'
import useOrderV2 from '../../useOrderV2'

/**
 * bắt buộc phải có gian thì mới chọn được kho
 ** với gian offline thì mặc định gán kho luôn
 ** với gian online:
 ** - liên kết 1-1 => fill được kho luôn
 ** - liên kết 1-n thì fill kho mặc định (trong ds n liên kết) vào
 ** => khi chọn sàn thì luôn có kho
 */
const WarehouseUnit = () => {
    const { setValues, values, setFieldValue } = useFormikContext()
    const { setVariantsOrder, variantsOrder, setAutoRouting, isAutoRouting, setSmeWarehouseSelected,
        optionsSmeWarehouse, loadingWarehouse, setVariantsGift, variantsGift,
        loadingStoreAndChannel, stores, channels,
        getWhMapped, whMappedData, loadingWhMappedData,
        getShippingConfigFee, setIsRecalculateCod
    } = useOrderContext()
    const { clearLogistic, verifyPromotion } = useOrderV2()
    const { scripts } = useOrderScript()
    const [alert, showAlert] = useState(null);

    const store = useMemo(() => {
        return values[ORDER_V2_KEYS.store];
    }, [values[ORDER_V2_KEYS.store]])

    const [_optionsSmeWarehouse, _defaultWarehouse] = useMemo(() => {
        const [optwh, dfwh] = handleWarehouseData(store, whMappedData, optionsSmeWarehouse)
        return [optwh, dfwh]
    }, [whMappedData, optionsSmeWarehouse, store])


    const [script_channel,
        script_store,
        script_warehouse,
        script_auto_routing
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.channel],
            scripts[ORDER_V2_KEYS.store],
            scripts[ORDER_V2_KEYS.sme_warehouse_step1],
            scripts[ORDER_V2_KEYS.is_auto_routing]
        ]
    }, [scripts])

    const onChangeStore = async (store) => {
        // đổi gian thì cần fill kho tương ứng luôn
        setFieldValue(ORDER_V2_KEYS.store, store)
        // tìm ra kho mặc định theo gian để gán
        const { data: whMappedData } = await getWhMapped({
            variables: {
                is_process_order: 1,
                store_id: store?.value
            },
            skip: !store || store?.sale_type == STORE_OFFLINE,
        })
        if (!store) {
            setFieldValue(ORDER_V2_KEYS.shipping_config_fee, 0)
            setFieldValue(ORDER_V2_KEYS.has_shipping_config_fee, 0)
            setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, 0)
            setFieldValue(ORDER_V2_KEYS.self_shipping_fee, 0)
        } // clear kho reset lại thông tin shipping config fee

        const [__, wh] = handleWarehouseData(store, whMappedData, optionsSmeWarehouse)
        setSmeWarehouseSelected(wh);
        clearLogistic(setFieldValue, values)
        if (store) {
            loadShippingConfigFee(store?.value)
        }
        setFieldValue(ORDER_V2_KEYS.sme_warehouse_step1, wh)
        setIsRecalculateCod(true)
    }
    const loadShippingConfigFee = async (value) => {
        const { data: dataShippingConfigFee } = await getShippingConfigFee({
            variables: {
                store_id: value
            },
            skip: value == undefined
        })
        const shipping_config_fee = dataShippingConfigFee?.coGetListSettingShippingConfigFee?.list_setting_shipping_fee?.[0]?.shipping_config_fee
        setFieldValue(ORDER_V2_KEYS.shipping_config_fee, shipping_config_fee || 0)
        setFieldValue(ORDER_V2_KEYS.has_shipping_config_fee, (shipping_config_fee !== undefined) ? 1 : 0)
        setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, shipping_config_fee)
        setFieldValue(ORDER_V2_KEYS.self_shipping_fee, shipping_config_fee)

    }

    const itemsLength = [...variantsOrder, ...variantsGift].length
    return (<>
        <div className='mt-4 pb-1 row' style={{ //borderBottom: "1px solid #00000026" 
        }}>
            <div className='col-3'>
                <Field
                    name={script_channel?.name}
                    label={script_channel?.label}
                    placeholder={script_channel?.placeholder}
                    component={ReSelectVertical}
                    isLoading={loadingStoreAndChannel}
                    style={{ marginBottom: 0 }}
                    isDisabled={script_channel.disable}
                    onChanged={(value) => {
                        setFieldValue('__changed__', true)
                        const currentChannel = values[ORDER_V2_KEYS.channel]
                        if (!!itemsLength) {
                            showAlert({
                                label: "kênh bán",
                                callbackCanceled: () => {
                                    setFieldValue(ORDER_V2_KEYS.channel, currentChannel)
                                },
                                callbackConfirmed: () => {
                                    setVariantsOrder([]);
                                    setVariantsGift([])
                                    const newValues = {
                                        ...values,
                                        [ORDER_V2_KEYS.channel]: value,
                                        customer_address_changed: true
                                    };
                                    Object.keys(newValues).forEach(key => {
                                        if (key.startsWith('variant') || key.startsWith('gift_variant')) delete newValues[key]
                                    });
                                    setValues(newValues);
                                    onChangeStore(undefined)
                                    if (scripts.enable)
                                        verifyPromotion(
                                            variantsOrder,
                                            setFieldValue,
                                            {
                                                ...newValues,
                                                [script_store?.name]: undefined,

                                            },
                                            values[key_voucher_product],
                                            values[key_voucher_order],
                                        )
                                }
                            })
                        }
                        else {
                            onChangeStore(undefined);
                            if (scripts.enable)
                                verifyPromotion(
                                    variantsOrder,
                                    setFieldValue,
                                    {
                                        ...values,
                                        [script_store?.name]: undefined,
                                        [script_channel?.name]: value,
                                        customer_address_changed: true
                                    },
                                    values[key_voucher_product],
                                    values[key_voucher_order],
                                )
                        }
                    }}
                    customFeedbackLabel={' '}
                    options={channels}
                    required={scripts[ORDER_V2_KEYS.channel].required}
                    controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    formatOptionLabel={(option, labelMeta) => {
                        return <div className='d-flex align-items-center'>
                            {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                            <span>{option.label}</span>
                        </div>
                    }}
                />
            </div>
            <div className='col-3'>
                <Field
                    name={script_store?.name}
                    label={script_store?.label}
                    placeholder={script_store?.placeholder}
                    component={ReSelectVertical}
                    isLoading={loadingStoreAndChannel}
                    required={scripts[ORDER_V2_KEYS.store].required}
                    style={{ marginBottom: 0 }}
                    isDisabled={script_store.disable}
                    customFeedbackLabel={' '}
                    onChanged={(value) => {
                        const _channel = channels.find(c => c?.value == value?.connector_channel_code)
                        const currentStore = values[ORDER_V2_KEYS.store]
                        setFieldValue('__changed__', true)
                        if (!!itemsLength) {
                            if (!(value?.sale_type == STORE_OFFLINE && currentStore?.sale_type == STORE_OFFLINE))
                                showAlert({
                                    label: "gian hàng",
                                    callbackCanceled: () => {
                                        onChangeStore(currentStore) // back lại store cũ
                                    },
                                    callbackConfirmed: () => {
                                        setVariantsOrder([]);
                                        setVariantsGift([])
                                        const newValues = {
                                            ...values,
                                            [ORDER_V2_KEYS.channel]: _channel,
                                            customer_address_changed: true
                                        };
                                        Object.keys(newValues).forEach(key => {
                                            if (key.startsWith('variant') || key.startsWith('gift_variant')) delete newValues[key]
                                        });
                                        setValues(newValues);
                                        onChangeStore(value) // phải đặt ở sau setValues nếu không thì sẽ bị ghi đè
                                        if (scripts.enable)
                                            verifyPromotion(
                                                variantsOrder,
                                                setFieldValue,
                                                {
                                                    ...newValues,
                                                    [script_store.name]: value,
                                                    [script_channel.name]: _channel
                                                },
                                                values[key_voucher_product],
                                                values[key_voucher_order],
                                            )
                                    }
                                })
                        }
                        else {
                            onChangeStore(value)
                            setFieldValue(ORDER_V2_KEYS.channel, _channel)
                            if (scripts.enable)
                                verifyPromotion(
                                    variantsOrder,
                                    setFieldValue,
                                    {
                                        ...values,
                                        [script_store.name]: value,
                                        [script_channel.name]: _channel,
                                        customer_address_changed: true
                                    },
                                    values[key_voucher_product],
                                    values[key_voucher_order],
                                )
                        }
                    }}
                    options={stores?.filter(s => s?.connector_channel_code == values[ORDER_V2_KEYS.channel]?.value || !values[ORDER_V2_KEYS.channel])}
                    controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    formatOptionLabel={(option, labelMeta) => {
                        return <div className='d-flex align-items-center'>
                            {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                            <span>{option.label}</span>
                        </div>
                    }}
                />
            </div>
            <div className='col-6'>
                <div className="d-flex align-items-center">
                    <label className={`col-form-label`}>{script_auto_routing.label}<span className='text-danger' > *</span></label>
                    {OPTIONS_ROUTING?.map(item => {
                        const __disable = !values[ORDER_V2_KEYS.store] || script_auto_routing.disable
                        return (
                            <label key={`item--${item?.value}`} className="radio mx-4" style={{ opacity: __disable ? 0.6 : 1, cursor: __disable ? "not-allowed" : "pointer" }}>
                                <input
                                    type="radio"
                                    checked={isAutoRouting == item.value}
                                    onChange={async (e) => {
                                        if (e.target.checked) {
                                            if (!!itemsLength && store?.sale_type == STORE_OFFLINE)
                                                showAlert({
                                                    label: "tự động điều phối kho",
                                                    callbackConfirmed: () => {
                                                        setVariantsOrder([]);
                                                        setVariantsGift([])
                                                        setAutoRouting(1 - isAutoRouting)// chỗ này chỉ có 2 giá trị là 1-0 nên có thể làm như này
                                                        if (isAutoRouting == 0) { // chuyển sang option tự động điều phối thì chuyển về kho mặc định
                                                            setFieldValue(ORDER_V2_KEYS.sme_warehouse_step1, _defaultWarehouse)
                                                            setSmeWarehouseSelected(_defaultWarehouse)
                                                            clearLogistic(setFieldValue, values)
                                                        }
                                                        const newValues = { ...values };
                                                        Object.keys(newValues).forEach(key => {
                                                            if (key.startsWith('variant') || key.startsWith('gift_variant')) delete newValues[key]
                                                        });
                                                        setValues(newValues);
                                                    }
                                                })
                                            else {
                                                setAutoRouting(1 - isAutoRouting);
                                                if (isAutoRouting == 0) { // chuyển sang option tự động điều phối thì chuyển về kho mặc định
                                                    setFieldValue(ORDER_V2_KEYS.sme_warehouse_step1, _defaultWarehouse)
                                                    setSmeWarehouseSelected(_defaultWarehouse)
                                                    clearLogistic(setFieldValue, values)
                                                }
                                            }
                                        }
                                    }}
                                    disabled={__disable}
                                />
                                <span></span>
                                &ensp;{item?.label}
                            </label>)
                    })}
                </div>
                <Field
                    name={script_warehouse?.name}
                    isDisabled={script_warehouse.checkDisable(isAutoRouting, store) || script_warehouse.disable}
                    component={ReSelectConfirmVertical}
                    style={{ marginBottom: 0, width: "300px", zIndex: 5 }}
                    placeholder={script_warehouse?.placeholder}
                    label={script_warehouse?.label}
                    isLoading={loadingWhMappedData || loadingWarehouse}
                    isShowConfirm={false}
                    // isShowConfirm={itemsLength > 0}
                    onChanged={value => {
                        const warehouseFinded = _optionsSmeWarehouse?.find(wh => wh?.value == value?.value);
                        setSmeWarehouseSelected(warehouseFinded);
                        clearLogistic(setFieldValue, values)
                        // setVariantsOrder([]);
                        // setVariantsGift([])
                        // const newValues = { ...values };
                        // Object.keys(newValues).forEach(key => {
                        //     if (key.startsWith('variant')) delete newValues[key]
                        // });
                        // setValues(newValues);
                    }}
                    customFeedbackLabel={' '}
                    isClearable={false}
                    options={_optionsSmeWarehouse}
                    required={scripts[ORDER_V2_KEYS.sme_warehouse_step1].required}
                />
            </div>
        </div>
        <ClearedAlert
            isAlert={alert}
            showAlert={showAlert}
            label={alert?.label || ""}
            callbackConfirmed={() => {
                if (!!alert.callbackConfirmed) {
                    alert.callbackConfirmed();
                    // enableTrigger.current = true
                }
            }}
            callbackCanceled={() => {
                !!alert?.callbackCanceled && alert.callbackCanceled()
            }}
        />
    </>
    )
}

const handleWarehouseData = (store, whMappedData, optionsSmeWarehouse) => {
    let optwh = []
    let dfwh = null;
    // const link_1_1 = store?.enable_map_multiple_wh == 0
    if (store?.sale_type == STORE_OFFLINE) {
        // case gian offline thì theo logic cũ: tự fill kho mặc định
        dfwh = getDefaultWh(optionsSmeWarehouse)
        optwh = optionsSmeWarehouse
    }
    else if (store?.sale_type == STORE_ONLINE) {
        const list = whMappedData?.scListSmeWHMapping || []
        if (!!list?.length) {
            const wh_ids = list.map(_ => _?.sme_warehouse_id).filter(Boolean)
            const __ = optionsSmeWarehouse?.filter(opt => wh_ids.includes(opt?.value))
            dfwh = getDefaultWh(__)
            optwh = __
        }
    }
    return [optwh, dfwh]
}
export default WarehouseUnit