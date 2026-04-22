import { useLazyQuery, useMutation } from '@apollo/client'
import { useFormikContext } from 'formik'
import { useEffect, useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import mutate_coGetLogisticServices from '../../../../../../graphql/mutate_coGetLogisticServices'
import query_prvListProvider2 from '../../../../../../graphql/query_prvListProvider2'
import query_coGetSettingShippingProvider from '../../../../../../graphql/query_coGetSettingShippingProvider'
import { KEY_GHN, KEY_GHTK, OPTIONS_TYPE_DELIVERY } from '../../../order-manual/OrderManualHelper'
import { CloseIcon } from '../../Icon'
import { useOrderContext } from '../../OrderV2Context'
import { getHeight, getLength, getWeight, getWidth } from '../../helpers'
import { ORDER_V2_KEYS, customer_recipient_address, key_discount, key_price, key_quantity, key_unit, key_voucher_order, key_voucher_product } from '../../scripts'
import { SOURCE } from '../../../source'
import { INSURANCE_FEE } from '../../../../../../utils'
import ConfigUnit from './ConfigUnit'
import TableTransportUnit from './TableTransportUnit'
import { useToasts } from 'react-toast-notifications'
import { useOrderScript } from '../../OrderV2Script'
import { CancelProviderAlert } from '../../ModalAlert'
import useOrderV2 from '../../useOrderV2'

const SectionInfoTransportV2 = () => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue, setFieldTouched, setValues } = useFormikContext()
    const { transportUnit, setTransportUnit, variantsOrder, variantsGift } = useOrderContext()
    const { addToast } = useToasts()
    const [alert, setAlert] = useState(null)
    const [logistics, setLogistics] = useState([]);
    const { scripts, setUpdatePackage } = useOrderScript()
    const pack_id_cancel_provider = scripts?.show_button_cancel_provider;
    const disable_transport = scripts?.disable_transport;
    const [getLogisticServices] = useMutation(mutate_coGetLogisticServices);
    const [loadingCheckLogisticFee, setLoadingCheckLogisticFee] = useState(false)
    const items = useMemo(() => [...variantsOrder, ...variantsGift], [variantsOrder, variantsGift]);
    const { clearLogistic } = useOrderV2()

    useEffect(() => {
        if (!!values?.edit_enable_transport_unit) {
            // case màn sửa thì phải open phần này luôn nếu như có data khi tạo
            setTransportUnit(true)
            setFieldValue('reCaculateFee', true)
        }
    }, [values?.edit_enable_transport_unit])

    const [getPrvProvider, { loading: loadingListProvider }] = useLazyQuery(query_prvListProvider2, {
        fetchPolicy: 'cache-and-network',
        variables: {
            list_category_code: ['logistic']
        }
    })

    const [getSettingShippingProvider] = useLazyQuery(query_coGetSettingShippingProvider, {
        fetchPolicy: 'cache-and-network'
    })

    const messWarningFee = useMemo(() => {
        let messWarning = [];
        let required_quantity = false;

        if (!items?.length) {
            messWarning.push(formatMessage({ defaultMessage: "Sản phẩm/quà" }))
        }

        items?.forEach(item => {
            const isSc = !!item?.is_sc
            const variant = item?.variant
            const isGift = isSc ? false : variant?.is_gift // quà tặng hàng hoá sàn thì coi là một hàng hoá sàn (giống logic trong init.js)
            const orderItemId = item?.id;
            const quantity_key = key_quantity(isGift, variant?.id, orderItemId)
            if (!values[quantity_key]) {
                setTimeout(() => {
                    setFieldTouched(quantity_key, true, true)
                }, 10)
                required_quantity = true
            }
        });

        if (required_quantity) {
            messWarning.push(formatMessage({ defaultMessage: "Sổ lượng sản phẩm/quà" }))
        }

        const smeWh = values[ORDER_V2_KEYS.sme_warehouse_step1]
        const customerRecipientAddress = values[customer_recipient_address];
        const is_new = customerRecipientAddress?.is_new
        const district = customerRecipientAddress?.district_code
        const province = customerRecipientAddress?.province_code
        const wards = customerRecipientAddress?.ward_code
        const phone = customerRecipientAddress?.phone // vô nghĩa nhưng PO yêu cầu cứ check vào
        const weight_key = ORDER_V2_KEYS.package_weight_step2
        const weight = values[weight_key]

        if (!is_new && !district || !province || (!wards && district != '755')) { // côn đảo
            messWarning.push(`Địa chỉ giao hàng`);
        }

        if (!phone) {
            messWarning.push(`Số điện thoại người nhận`);
        }

        if (!smeWh) {
            messWarning.push(`Địa chỉ lấy hàng`);
        }

        if (!weight) {
            setTimeout(() => {
                setFieldTouched(weight_key, true, true)
            }, 10)
            messWarning.push(`Trọng lượng kiện hàng`);
        }

        return messWarning
    }, [values, items])

    const getCodAmount = () => {
        const totalPriceVariant = variantsOrder?.reduce((result, item) => {
            const variantId = item?.variant?.id
            const orderItemId = item?.id;
            const [variantQuantity, variantPrice] = [
                values[key_quantity(false, variantId, orderItemId)] || 0,
                values[key_price(false, variantId, orderItemId)],
            ];
            result += (variantQuantity * variantPrice)
            return result
        }, 0);

        const totalDiscountVariant = variantsOrder?.reduce((result, item) => {
            const variantId = item?.variant?.id
            const orderItemId = item?.id;
            const [variantDiscountUnit, variantPrice, variantQuantity, variantDiscount] = [
                values[key_unit(false, variantId, orderItemId)] || 0,
                values[key_price(false, variantId, orderItemId)],
                values[key_quantity(false, variantId, orderItemId)] || 1,
                values[key_discount(false, variantId, orderItemId)] || 0,
            ]
            let discounts;
            if (variantDiscountUnit?.value) {
                discounts = variantQuantity * Math.round((variantDiscount * variantPrice) / 100)
            } else {
                discounts = variantQuantity * variantDiscount
            };
            result += discounts
            return result
        }, 0);

        // Giảm giá sản phẩm (bởi shop + bởi sàn)
        const isManual = values[ORDER_V2_KEYS.source] === SOURCE.MANUAL;
        const platformDiscount = isManual ? 0 : (values[ORDER_V2_KEYS.platform_discount] || 0);
        const totalProductDiscount = totalDiscountVariant + platformDiscount;

        // Mã giảm giá (của shop + của sàn)
        const isApplyVoucher = !!(values[key_voucher_order] || values[key_voucher_product]);
        const totalDiscountVoucher = isApplyVoucher 
            ? ((values[key_voucher_order]?.discount_price || 0) + (values[key_voucher_product]?.discount_price || 0))
            : 0;
        const promotionPlatformAmount = isManual ? 0 : (values[ORDER_V2_KEYS.promotion_platform_amount] || 0);
        const totalVoucherDiscount = (isApplyVoucher ? totalDiscountVoucher : (values[ORDER_V2_KEYS.promotion_seller_amount] || 0)) + promotionPlatformAmount;

        // Tổng giảm giá = Giảm giá sản phẩm + Mã giảm giá
        const totalDiscount = totalProductDiscount + totalVoucherDiscount;
        const cod = totalPriceVariant - totalDiscount;
        return cod
    }

    const getPayload = () => {
        // check sản phẩm
        let totalAmount = 0;
        const order_items = items?.map(item => { // quà trùng id thì sao ???
            const variant = item?.variant
            const isSc = !!item?.is_sc
            const isGift = isSc ? false : variant?.is_gift // quà tặng hàng hoá sàn thì coi là một hàng hoá sàn (giống logic trong init.js)
            const orderItemId = item?.id;
            totalAmount += (values[key_price(isGift, variant?.id, orderItemId)] * values[key_quantity(isGift, variant?.id, orderItemId)])
            const product_name = isSc ? variant?.product?.name : variant?.sme_catalog_product?.name
            return {
                product_name: product_name || "",
                weight: Number((getWeight(item) / 1000).toFixed(2)),
                quantity_purchased: values[key_quantity(isGift, variant?.id, orderItemId)],
                length: Number(getLength(item)),
                width: Number(getWidth(item)),
                height: Number(getHeight(item)),
                original_price: Number(variant?.price || 0),
            }
        })
        const customerRecipientAddress = values[customer_recipient_address];
        const variables = {
            goods_value: getCodAmount(),
            height: values[ORDER_V2_KEYS.package_height_step2] || null,
            item_value: totalAmount,
            length: values[ORDER_V2_KEYS.package_length_step2] || null,
            order_items,
            pick_date: values['pick_shift']?.date,
            pick_time_slot_id: values['pick_shift']?.id,
            pick_work_shift: values['pick_shift']?.pick_work_shift,
            ref_order_id: values[ORDER_V2_KEYS.ref_id],
            receiver: {
                district: customerRecipientAddress?.district_code,
                province: customerRecipientAddress?.province_code,
                wards: customerRecipientAddress?.ward_code,
                short_address: '',
                full_address: customerRecipientAddress?.address,
                is_new: customerRecipientAddress?.is_new,
            },
            sender: {
                district: values[ORDER_V2_KEYS.sme_warehouse_step1]?.district_code,
                province: values[ORDER_V2_KEYS.sme_warehouse_step1]?.province_code,
                wards: values[ORDER_V2_KEYS.sme_warehouse_step1]?.ward_code,
                phone: values[ORDER_V2_KEYS.sme_warehouse_step1]?.contact_phone,
                short_address: values[ORDER_V2_KEYS.sme_warehouse_step1]?.address
            },
            shipping_service: values['service_logistic']?.code,
            system_code: values['service_logistic']?.provider_system_code,
            weight: +values[ORDER_V2_KEYS.package_weight_step2] || 0,
            width: values[ORDER_V2_KEYS.package_width_step2] || null,
        }
        return variables
    }

    const autoSelectService = (delivery, logistic_shop, service, config) => {
        const system_code = delivery?.provider?.system_code;
        const isGHN = system_code === KEY_GHN;
        const isGHTK = system_code === KEY_GHTK;
        const providerId = delivery?.provider?.id;
        
        let price = service?.price || 0;
        let _insuranceFee = values?.insuranceFee;
        const _service_adds = service?.service_adds?.map(s => {
            const _disable = (s?.code === INSURANCE_FEE) && (isGHN || isGHTK);
            const shouldAutoCheck = config?.service_adds?.includes(s?.code);
            
            let checked = shouldAutoCheck || 
                          ((s?.code === INSURANCE_FEE) && (isGHN || isGHTK));
            
            if (checked && s?.code === INSURANCE_FEE) {
                _insuranceFee = { system_code, code: s?.code, price: s?.price, total_price: s?.total_price };
            }
            else if (s?.code === INSURANCE_FEE && values?.insuranceFee?.system_code !== system_code) {
                _insuranceFee = null;
            }
            
            if (checked) {
                price = s?.total_price;
            }
            
            return { ...s, disable: _disable };
        });
        
        // Set values vào formik
        const _values = {
            ...values,
            service_logistic: {
                code: service?.code,
                logisticId: delivery?.provider?.providerConnected?.[0]?.id,
                name: delivery?.provider?.name,
                original_price: service?.price,
                provider_system_code: system_code,
                providerId,
                service_adds: _service_adds,
                serviceName: service?.name,
                shop_id: logistic_shop?.id,
            },
            insuranceFee: _insuranceFee,
            pick_shift: null,
            delivery_appointment: null,
            logistic_shipping_fee: price,
            reCaculateFee: false,
            [ORDER_V2_KEYS.shipping_config_fee]: values?.[ORDER_V2_KEYS.has_shipping_config_fee] == 0 
                ? price 
                : values[ORDER_V2_KEYS.shipping_config_fee],
        };
        
        setValues(_values);
    };

    const onReCaculateLogisticFee = async (re) => {
        try {
            if (messWarningFee.length) {
                addToast(`Bạn vui lòng điền đủ thông tin (${messWarningFee?.join(', ')}) để tính phí vận chuyển.`, { appearance: "error" })
                return;
            }
            const variables = getPayload()
            if (re)
                setFieldValue('reCaculateFee', false);
            setLogistics([]);
            setLoadingCheckLogisticFee(true)
            setFieldValue("insuranceFee", null)
            setFieldValue("service_logistic", null)
            setFieldValue('pick_shift', null)
            setFieldValue('delivery_appointment', null)
            if (!!values?.current_logistic)
                setFieldValue('current_logistic', null)
            const _logistic_shipping_fee = 0
            if (values?.fixed_shipping_fee_value === undefined) {
                setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee, 0); // 2 cái này luôn phải đi cùng nhau
            }
            setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee_percent, 0)// 2 cái này luôn phải đi cùng nhau
            const shipping_config_fee = values[ORDER_V2_KEYS.shipping_config_fee] || 0
            setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, shipping_config_fee);
            // enableTrigger.current = true
            const { data: listProviders } = await getPrvProvider()
            let _logistics = []
            let err = null
            let check = 0;
            for (let prv of (listProviders?.prvListProvider?.data || [])) {
                getLogisticServices({
                    variables: { ...variables, logistics_provider_id: prv?.id }
                }).then(({ data }) => {
                    check++;
                    if (data?.coGetLogisticServices?.success) {
                        _logistics = [..._logistics, ...data?.coGetLogisticServices?.logistics]
                        setLogistics(_logistics)
                    }
                    
                    if (check == (listProviders?.prvListProvider?.data || [])?.length) {
                        setLoadingCheckLogisticFee(false)
                        
                        // Gọi API lấy config shipping provider sau khi có logistics
                        getSettingShippingProvider().then(({ data: configData }) => {
                            const config = configData?.coGetSettingShippingProvider;
                            if (!config) return;
                            
                            const currentWarehouseId = values[ORDER_V2_KEYS.sme_warehouse_step1]?.id;
                            const isWarehouseMatched = config?.sme_warehouse_ids?.includes(currentWarehouseId);
                            
                            if (!isWarehouseMatched) {
                                console.log('Kho không khớp với config');
                                return;
                            }
                            
                            let matched = false;
                            
                            for (const delivery of _logistics) {
                                const providerConnectedId = delivery?.provider?.providerConnected?.[0]?.id;
                                
                                if (providerConnectedId === config?.providers_connected_id) {
                                    const isGHN = delivery?.provider?.system_code === KEY_GHN;
                                    
                                    for (const logistic_shop of delivery?.logistic_shops || []) {
                                        
                                        // Chỉ check logistic_provider_shop_id nếu là GHN
                                        if (isGHN && 
                                            config?.logistic_provider_shop_id !== null && 
                                            config?.logistic_provider_shop_id !== undefined &&
                                            logistic_shop?.id !== config?.logistic_provider_shop_id) {
                                            continue;
                                        }
                                        
                                        const matchedService = logistic_shop?.logistic_services?.find(
                                            service => service?.code === config?.service_code
                                        );
                                        
                                        if (matchedService) {
                                            autoSelectService(delivery, logistic_shop, matchedService, config);
                                            matched = true;
                                            break;
                                        }
                                    }
                                }
                                if (matched) break;
                            }
                            
                            if (!matched) {
                                console.log('Không tìm thấy provider/service phù hợp với config');
                            }
                        }).catch((error) => {
                            console.error('Error fetching shipping provider config:', error);
                        });
                    }
                    else {
                        err = data?.coGetLogisticServices?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' })
                    }
                });
            }
            if (err) addToast(data?.coGetLogisticServices?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        }
    };

    return (
        <Card>
            <CardBody>
                <div className='d-flex align-items-center justify-content-between'>
                    <h5>
                        {formatMessage({ defaultMessage: "Thông tin vận chuyển" })}
                    </h5>
                    {!!pack_id_cancel_provider ?
                        <button className='btn btn-secondary w-100px' onClick={() => {
                            setAlert(true)
                        }}>
                            {formatMessage({ defaultMessage: "Sửa" })}
                        </button> :
                        (!disable_transport && (!transportUnit ? <button className='btn btn-primary' onClick={() => {
                            setTransportUnit(true)
                            if (values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[1].value)
                                onReCaculateLogisticFee(true)
                            setFieldValue('__changed__', true)
                        }}>
                            {formatMessage({ defaultMessage: "Thêm vận chuyển" })}
                        </button> :
                            <div className='d-flex cursor-pointer align-items-center justify-content-center'
                                style={{ height: "38px", width: "38px" }}
                                onClick={() => {
                                    setTransportUnit(false);
                                    // setFieldValue('service_logistic', null); // clear dịch vụ đã chọn
                                    // setFieldValue('reCaculateFee', true); // hiện lại nút tính phí vận chuyển
                                    // setFieldValue("insuranceFee", null)
                                    clearLogistic(setFieldValue, values)
                                }}>
                                <CloseIcon />
                            </div>))
                    }
                </div>
                {!!transportUnit && <>
                    <ConfigUnit onReCaculateLogisticFee={onReCaculateLogisticFee} />
                    {values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[1].value &&
                        <TableTransportUnit
                            loadingListProvider={loadingListProvider}
                            onReCaculateLogisticFee={onReCaculateLogisticFee}
                            logistics={logistics}
                            loadingCheckLogisticFee={loadingCheckLogisticFee}
                            messWarningFee={messWarningFee}
                            getPayload={getPayload}
                        />}
                </>}
                {!!alert && <CancelProviderAlert
                    isAlert={alert}
                    packageId={pack_id_cancel_provider}
                    showAlert={setAlert}
                    onHide={(res) => {
                        if (!!res) {
                            setUpdatePackage(res);
                            clearLogistic(setFieldValue, values)
                        }
                        setAlert(null)
                    }}
                />}
            </CardBody>
        </Card>
    )
}

export default SectionInfoTransportV2