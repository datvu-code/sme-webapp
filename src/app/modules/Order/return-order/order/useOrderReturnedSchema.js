import { have_transport, ORDER_RETURNED_SCRIPT } from "./order-returned-script"
import * as Yup from "yup"
import { useIntl } from "react-intl"
import { BY_BUYER, BY_SELLER, BY_SHIPPING_CARRIER, MAX_CHAR, NHAP_TAY, RETURN_STATUS } from "./order-returned-helper"
import { formatNumberToCurrency } from "../../../../../utils"
import { useCallback } from "react"

export default function useOrderReturnedSchema() {
    const { formatMessage } = useIntl()
    const get_base_info_schema = () => {
        return {
            [ORDER_RETURNED_SCRIPT.ref_return_id]: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Mã đơn hàng" }) }))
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
                .when(ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id, {
                    is: values => {
                        return values == NHAP_TAY;
                    },
                    then: Yup.string().nullable().required(formatMessage({ defaultMessage: "Vui lòng nhập mã đơn hàng" }))
                        .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Mã đơn hàng" }) }))
                })
            // .when(`order_code_boolean_step1`, {
            //     is: values => {
            //         return !!values && !!values[ORDER_RETURNED_SCRIPT.ref_return_id];
            //     },
            //     then: Yup.string().oneOf([ORDER_RETURNED_SCRIPT.ref_return_id], formatMessage({ defaultMessage: 'Mã đơn hàng đã tồn tại' }))
            // }),
        }
    }

    const get_return_info_schema = () => {
        return {
            [ORDER_RETURNED_SCRIPT.message_to_seller]: Yup.string().nullable()
                .max(MAX_CHAR, formatMessage({ defaultMessage: "Ghi chú khách hàng tối đa {length} ký tự" }, { length: MAX_CHAR })),
            [ORDER_RETURNED_SCRIPT.sme_note]: Yup.string().nullable()
                .max(MAX_CHAR, formatMessage({ defaultMessage: "Ghi chú nội bộ tối đa {length} ký tự" }, { length: MAX_CHAR })),
            [ORDER_RETURNED_SCRIPT.sme_reason_text]: Yup.string().nullable()
                .max(MAX_CHAR, formatMessage({ defaultMessage: "Chi tiết lỗi tối đa {length} ký tự" }, { length: MAX_CHAR })),
        }
    }

    const get_refund_info_schema = () => {
        return {
            [ORDER_RETURNED_SCRIPT.refund_total]: Yup.number()
                .when('order_paid_price', values => {
                    if (typeof values == 'number') {
                        return Yup.number().nullable().max(values, formatMessage({ defaultMessage: 'Tổng tiền hoàn không thể lớn hơn tổng tiền đơn hàng ({value}đ)' }, { value: formatNumberToCurrency(values) }))
                    }
                    else {
                        return Yup.number().nullable().max(120000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '120,000,000', name: formatMessage({ defaultMessage: "Tổng tiền hoàn" }) }))
                    }
                })
            // [ORDER_RETURNED_SCRIPT.loyalty_point]: Yup.number().nullable(),
        }
    }

    const get_transport_schema = () => {
        return {
            [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: Yup.number()
                .nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number()
                        .nullable()
                        .max(
                            120000000,
                            formatMessage({
                                defaultMessage: "{name} tối đa {max}đ"
                            }, {
                                max: '120,000,000',
                                name: formatMessage({ defaultMessage: "Phí vận chuyển người bán hỗ trợ" })
                            })
                        )
                        .when(ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee, (actualInitialShippingFee, schema) => {
                            if (typeof actualInitialShippingFee === 'number') {
                                return schema.max(
                                    actualInitialShippingFee,
                                    formatMessage({ defaultMessage: 'Hỗ trợ vận chuyển không thể lớn hơn phí vận chuyển thực tế ban đầu' })
                                )
                            }
                            return schema;
                        }),
                    otherwise: Yup.number().nullable()
                }),
            [ORDER_RETURNED_SCRIPT.length]: Yup.number().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number()
                        .notRequired()
                        .nullable()
                        .min(1, formatMessage({ defaultMessage: "Chiều dài tối thiểu {min} cm" }, { min: 1 }))
                        .max(100, formatMessage({ defaultMessage: "Chiều dài tối đa {max} cm" }, { max: 100 })),
                }),
            [ORDER_RETURNED_SCRIPT.width]: Yup.number().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number()
                        .notRequired()
                        .nullable()
                        .min(1, formatMessage({ defaultMessage: "Chiều rộng tối thiểu {min} cm" }, { min: 1 }))
                        .max(100, formatMessage({ defaultMessage: "Chiều rộng tối đa {max} cm" }, { max: 100 })),
                }),
            [ORDER_RETURNED_SCRIPT.height]: Yup.number().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number()
                        .notRequired()
                        .nullable()
                        .min(1, formatMessage({ defaultMessage: "Chiều cao tối thiểu {min} cm" }, { min: 1 }))
                        .max(100, formatMessage({ defaultMessage: "Chiều cao tối đa {max} cm" }, { max: 100 })),
                }),
            [ORDER_RETURNED_SCRIPT.weight]: Yup.number().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER || value == BY_SHIPPING_CARRIER) {
                                return Yup.number()
                                    .nullable()
                                    .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Trọng lượng kiện hàng" }).toLowerCase() }))
                                    .moreThan(0, formatMessage({ defaultMessage: "Trọng lượng kiện hàng phải lớn hơn {min} kg" }, { min: 0 }))
                                    .max(100, formatMessage({ defaultMessage: "Trọng lượng kiện hàng tối đa {max} kg" }, { max: 100 }))
                            }
                        })
                }),
            [ORDER_RETURNED_SCRIPT.p_delivery_method]: Yup.object()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.object()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER || value == BY_SHIPPING_CARRIER) {
                                return Yup.object().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Phương thức lấy hàng" }).toLowerCase() }))
                            }
                        })
                }),
            [ORDER_RETURNED_SCRIPT.shipping_original_fee]: Yup.number().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.number().nullable()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER || value == BY_SHIPPING_CARRIER) {
                                return Yup.number().nullable().max(10000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '10,000,000', name: formatMessage({ defaultMessage: "Phí vận chuyển" }) }))
                            }
                        })
                }),
            [ORDER_RETURNED_SCRIPT.tracking_number]: Yup.string() // case tự giao
                .nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.string().nullable()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER) {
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
                }),
            [ORDER_RETURNED_SCRIPT.shipping_carrier]: Yup.object()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.object()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER) {
                                return Yup.object()
                                    .nullable()
                                    .required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Đơn vị vận chuyển" }).toLowerCase() }))
                            }
                        })
                }),
            [ORDER_RETURNED_SCRIPT.shipping_note]: Yup.string().nullable()
                .when(have_transport, {
                    is: value => value,
                    then: Yup.string().nullable()
                        .when(ORDER_RETURNED_SCRIPT.shipping_chosen_by, value => {
                            if (value == BY_SELLER || value == BY_SHIPPING_CARRIER) {
                                return Yup.string().nullable()
                                    .max(MAX_CHAR, formatMessage({ defaultMessage: "Ghi chú vận chuyển tối đa {length} ký tự" }, { length: MAX_CHAR }))
                            }
                        })
                }),
        }
    }

    const clearLogistic = useCallback((setFieldValue, values) => {
        if (!!values?.service_logistic)
            setFieldValue('service_logistic', null); // clear dịch vụ đã chọn
        if (!values?.[ORDER_RETURNED_SCRIPT.recalculate_fee])
            setFieldValue(ORDER_RETURNED_SCRIPT.recalculate_fee, true); // hiện lại nút tính phí vận chuyển
        if (!!values?.insuranceFee)
            setFieldValue("insuranceFee", null) // clear phí khai giá
        if (!!values?.current_logistic)
            setFieldValue('current_logistic', null)
        if(values?.status !== RETURN_STATUS.REQUESTED && values?.status !== RETURN_STATUS.JUDGING){
            setFieldValue(ORDER_RETURNED_SCRIPT.shipping_fee_gap, values[ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee]);
        }
        else {
            setFieldValue(ORDER_RETURNED_SCRIPT.shipping_fee_gap, 0);
            setFieldValue(ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee, 0)
        }
        setFieldValue(ORDER_RETURNED_SCRIPT.shipping_original_fee, 0);
        setFieldValue(ORDER_RETURNED_SCRIPT.tracking_number, null);
        setFieldValue(ORDER_RETURNED_SCRIPT.shipping_carrier, undefined);
    }, [])

    return {
        get_base_info_schema,
        get_return_info_schema,
        get_refund_info_schema,
        get_transport_schema,
        clearLogistic,
    }
}