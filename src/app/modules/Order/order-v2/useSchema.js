import * as Yup from "yup";
import { useIntl } from 'react-intl'
import { ORDER_V2_KEYS, key_discount, key_price, key_quantity, key_unit } from "./scripts";
import { OPTIONS_TYPE_DELIVERY } from "../order-manual/OrderManualHelper";
import { NHAP_TAY } from "./helpers";
export const VALIDATE_INVENTORY = 'Số lượng lớn hơn tồn sẵn sàng bán'
const MAX_VALIDATE_NUMBER = 9999
const useSchema = () => {
    const { formatMessage } = useIntl()
    const get_base_schemal = () => {
        return {
            [ORDER_V2_KEYS.related_order]: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Mã đơn liên quan" }) }))
                .test(
                    'chua-ky-tu-space-o-dau-cuoi',
                    formatMessage({ defaultMessage: 'Mã đơn liên quan không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return true;
                    },
                )
                .test(
                    'chua-ky-tu-2space',
                    formatMessage({ defaultMessage: 'Mã đơn liên quan không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return true;
                    },
                ),
            [ORDER_V2_KEYS.ref_id]: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Mã đơn hàng" }) }))
                // .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Mã đơn hàng" }).toLowerCase() }))
                .test(
                    'chua-ky-tu-space-o-dau-cuoi',
                    formatMessage({ defaultMessage: 'Mã đơn hàng không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return true;
                    },
                )
                .test(
                    'chua-ky-tu-2space',
                    formatMessage({ defaultMessage: 'Mã đơn hàng không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return true;
                    },
                )
                .when(ORDER_V2_KEYS.gen_id, {
                    is: values => {
                        return values == NHAP_TAY;
                    },
                    then: Yup.string().nullable().required(formatMessage({ defaultMessage: "Vui lòng nhập mã đơn hàng" }))
                        .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Mã đơn hàng" }) }))
                })
                .when(`order_code_boolean_step1`, {
                    is: values => {
                        return !!values && !!values[`ref_id`];
                    },
                    then: Yup.string().oneOf([`ref_id`], formatMessage({ defaultMessage: 'Mã đơn hàng đã tồn tại' }))
                }),
            [ORDER_V2_KEYS.order_at]: Yup.date()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng chọn thời gian phát sinh đơn" }))
                .typeError(formatMessage({ defaultMessage: "Vui lòng chọn thời gian phát sinh đơn" })),
            order_code_boolean_step1: Yup.object().notRequired(),
            [ORDER_V2_KEYS.channel]: Yup.object()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Kênh bán" }).toLowerCase() })),
            [ORDER_V2_KEYS.store]: Yup.object()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Gian hàng" }).toLowerCase() })),
            [ORDER_V2_KEYS.sme_warehouse_step1]: Yup.object()
                .nullable()
                .when(ORDER_V2_KEYS.store, values => {
                    if (!!values) {
                        return Yup.object().nullable().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Kho xử lý" }).toLowerCase() }))
                    }
                }),
            // [ORDER_V2_KEYS.payment_method_step2]: Yup.object().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Phương thức thanh toán" }).toLowerCase() })),
            [ORDER_V2_KEYS.promotion_seller_amount]: Yup.number()
                .max(120000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '120,000,000', name: formatMessage({ defaultMessage: "Mã giảm giá" }) })),
            promotion_seller_amount_percent: Yup.number()
                .max(100, formatMessage({ defaultMessage: "{name} tối đa {max}%" }, { max: '100', name: formatMessage({ defaultMessage: "Mã giảm giá" }) })),
            [ORDER_V2_KEYS.shipping_config_fee]: Yup.number()
                .max(10000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '10,000,000', name: formatMessage({ defaultMessage: "Phí vận chuyển báo khách" }) })),
        }
    }

    const get_transport_schema = () => {
        return {
            [ORDER_V2_KEYS.package_length_step2]: Yup.number()
                .notRequired()
                .nullable()
                .min(1, formatMessage({ defaultMessage: "Chiều dài tối thiểu {min} cm" }, { min: 1 }))
                .max(100, formatMessage({ defaultMessage: "Chiều dài tối đa {max} cm" }, { max: 100 })),
            [ORDER_V2_KEYS.package_width_step2]: Yup.number()
                .notRequired()
                .nullable()
                .min(1, formatMessage({ defaultMessage: "Chiều rộng tối thiểu {min} cm" }, { min: 1 }))
                .max(100, formatMessage({ defaultMessage: "Chiều rộng tối đa {max} cm" }, { max: 100 })),
            [ORDER_V2_KEYS.package_height_step2]: Yup.number()
                .notRequired()
                .nullable()
                .min(1, formatMessage({ defaultMessage: "Chiều cao tối thiểu {min} cm" }, { min: 1 }))
                .max(100, formatMessage({ defaultMessage: "Chiều cao tối đa {max} cm" }, { max: 100 })),
            [ORDER_V2_KEYS.package_weight_step2]: Yup.number()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Trọng lượng kiện hàng" }).toLowerCase() }))
                .moreThan(0, formatMessage({ defaultMessage: "Trọng lượng kiện hàng phải lớn hơn {min} kg" }, { min: 0 }))
                .max(100, formatMessage({ defaultMessage: "Trọng lượng kiện hàng tối đa {max} kg" }, { max: 100 })),
            [ORDER_V2_KEYS.p_delivery_method]: Yup.object().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Phương thức lấy hàng" }).toLowerCase() })),
            [ORDER_V2_KEYS.self_shipping_fee]: Yup.number() // case tự giao
                .max(10000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '10,000,000', name: formatMessage({ defaultMessage: "Phí vận chuyển" }) })),
            [ORDER_V2_KEYS.tracking_number]: Yup.string() // case tự giao
                .nullable()
                .when(ORDER_V2_KEYS.shipping_type, value => {
                    if (value?.value == OPTIONS_TYPE_DELIVERY[0].value) {
                        return Yup.string() // case tự giao
                            .nullable()
                            .max(20, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 20, name: formatMessage({ defaultMessage: "Mã vận đơn" }) }))
                            .test(
                                'chua-ky-tu-space-o-dau-cuoi',
                                formatMessage({ defaultMessage: 'Mã vận đơn không được chứa dấu cách ở đầu và cuối' }),
                                (value, context) => {
                                    if (!!value) {
                                        return value.length == value.trim().length;
                                    }
                                    return true;
                                },
                            )
                            .test(
                                'chua-ky-tu-2space',
                                formatMessage({ defaultMessage: 'Mã vận đơn không được chứa 2 dấu cách liên tiếp' }),
                                (value, context) => {
                                    if (!!value) {
                                        return !(/\s\s+/g.test(value))
                                    }
                                    return true;
                                },
                            )
                    }
                })
            ,
        }
    }

    const get_shipping_carrier_schema = (shippingType, transportUnit) => {
        let schema = {
            [ORDER_V2_KEYS.shipping_discount_seller_fee]: Yup.number()
                .when(ORDER_V2_KEYS.shipping_config_fee, values => {
                    if (typeof values == 'number') {
                        return Yup.number()
                            .max(values, formatMessage({ defaultMessage: 'Hỗ trợ vận chuyển không thể lớn hơn phí vận chuyển báo khách' }))
                    }
                }),
            shipping_discount_seller_fee_percent: Yup.number()
                .max(100, formatMessage({ defaultMessage: "{name} tối đa {max}%" }, { max: '100', name: formatMessage({ defaultMessage: "Hỗ trợ vận chuyển" }) })),
        }
        if (transportUnit && shippingType == OPTIONS_TYPE_DELIVERY[0].value)
            return {
                ...schema,
                [ORDER_V2_KEYS.shipping_carrier]: Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Đơn vị vận chuyển" }).toLowerCase() })),

            }
        return schema
    }

    const get_product_schema = (smeWarehouseSelected, variantsOrder, isAutoRouting, wh_export_code) => {
        let schema = {};
        (variantsOrder || []).forEach(item => {
            const variant = item?.variant;
            const _variant_id = variant?.id
            const _sme_variant_linked = item?._sme_variant_linked
            const orderItemId = item?.id;

            const _key_price = key_price(false, _variant_id, orderItemId)
            const _key_discount = key_discount(false, _variant_id, orderItemId)

            if (!!_sme_variant_linked) {
                // case hàng hoá sàn 
                // (vì hh sàn map với hh kho và không cho phép chọn hh sàn không lk với hh kho => nếu tồn tại field này thì đây là case hàng hoá sàn)
                let stockAvaiable = variant?.sellable_stock || 0;
                schema[_key_discount] = Yup.number()
                    .notRequired()
                    .when(_key_price, values => {
                        if (typeof values == 'number') {
                            return Yup.number().max(values, formatMessage({ defaultMessage: 'Chiết khấu không được vượt quá đơn giá của hàng hóa' }))
                        }
                    })
                    .when(key_unit(false, _variant_id, orderItemId), values => {
                        if (!!values?.value) {
                            return Yup.number().max(100, formatMessage({ defaultMessage: 'Chiết khấu tối đa 100%' }))
                        }
                    })
                schema[_key_price] = Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập đơn giá' }))
                    .max(120000000, formatMessage({ defaultMessage: 'Đơn giá tối đa 120.000.000đ' }))
                schema[key_quantity(false, _variant_id, orderItemId)] = Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng hàng hóa' }))
                    .moreThan(0, formatMessage({ defaultMessage: 'Số lượng hàng hóa phải lớn hơn 0' }))
                    .max(stockAvaiable, VALIDATE_INVENTORY)
                    .test(
                        "total-value-check",
                        "Số lượng hàng hoá quá lớn",
                        function (value) {
                            const { price, discount } = this.parent;
                            if (value == null || price == null || discount == null) return true; // skip khi chưa nhập đủ
                            const total = value * (price - discount);
                            return total < 1000000000000 && value < 10000;
                        }
                    )
            }
            else { // case hàng hoá là từ kho
                if (!smeWarehouseSelected) return;
                let stockAvaiable = 0;
                const inventories = variant?.inventories?.filter(wh => isAutoRouting == 1 ? true : (wh?.sme_store_id == smeWarehouseSelected?.value)) || []; // tự động điều phối thì tổng tất cả tồn từ tất cả các kho
                inventories.forEach(iv => { stockAvaiable += iv?.stock_available })
                const isCheckStock = !smeWarehouseSelected?.allow_preallocate && stockAvaiable <= MAX_VALIDATE_NUMBER && !wh_export_code;

                schema[key_discount(false, _variant_id, orderItemId)] = Yup.number()
                    .notRequired()
                    .when(key_price(false, _variant_id, orderItemId), values => {
                        if (typeof values == 'number') {
                            return Yup.number()
                                .max(values, formatMessage({ defaultMessage: 'Chiết khấu không được vượt quá đơn giá của hàng hóa' }))
                        }
                    })
                    .when(key_unit(false, _variant_id, orderItemId), values => {
                        if (!!values?.value) {
                            return Yup.number()
                                .max(100, formatMessage({ defaultMessage: 'Chiết khấu tối đa 100%' }))
                        }
                    })
                schema[key_price(false, _variant_id, orderItemId)] = Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập đơn giá' }))
                    .max(120000000, formatMessage({ defaultMessage: 'Đơn giá tối đa 120.000.000đ' }))
                schema[key_quantity(false, _variant_id, orderItemId)] = Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng hàng hóa' }))
                    .moreThan(0, formatMessage({ defaultMessage: 'Số lượng hàng hóa phải lớn hơn 0' }))
                    .max(
                        isAutoRouting == 1 ? MAX_VALIDATE_NUMBER : (isCheckStock ? stockAvaiable : MAX_VALIDATE_NUMBER),
                        isAutoRouting == 1 ? formatMessage({ defaultMessage: 'Số lượng hàng hóa phải nhỏ hơn 10000' }) : (isCheckStock ? VALIDATE_INVENTORY : formatMessage({ defaultMessage: 'Số lượng hàng hóa phải nhỏ hơn 10.000' }))
                    )
            }
        })
        return schema
    }

    const get_gift_schema = (smeWarehouseSelected, variantsGift, isAutoRouting, wh_export_code) => {
        let schema = {};
        (variantsGift || []).forEach(item => {
            if (!smeWarehouseSelected) return;
            const variant = item?.variant
            const orderItemId = item?.id;
            let stockAvaiable = 0;
            const inventories = variant?.inventories?.filter(wh => isAutoRouting == 1 ? true : (wh?.sme_store_id == smeWarehouseSelected?.value)) || []; // tự động điều phối thì tổng tất cả tồn từ tất cả các kho
            inventories.forEach(iv => { stockAvaiable += iv?.stock_available })
            const isCheckStock = !smeWarehouseSelected?.allow_preallocate && stockAvaiable <= MAX_VALIDATE_NUMBER && !wh_export_code;
            // stockAvaiable -= cần tính cả số lượng sản phẩm đã add
            schema[key_quantity(true, variant?.id, orderItemId)] = Yup.number()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng hàng hóa' }))
                .moreThan(0, formatMessage({ defaultMessage: 'Số lượng hàng hóa phải lớn hơn 0' }))
                .max(
                    isAutoRouting == 1 ? MAX_VALIDATE_NUMBER : (isCheckStock ? stockAvaiable : MAX_VALIDATE_NUMBER),
                    isAutoRouting == 1 ? formatMessage({ defaultMessage: 'Số lượng hàng hóa phải nhỏ hơn 10000' }) : (isCheckStock ? VALIDATE_INVENTORY : formatMessage({ defaultMessage: 'Số lượng hàng hóa phải nhỏ hơn 10.000' }))
                )
        })
        return schema
    }
    return {
        get_base_schemal,
        get_transport_schema,
        get_shipping_carrier_schema,
        get_product_schema,
        get_gift_schema
    }
}

export default useSchema