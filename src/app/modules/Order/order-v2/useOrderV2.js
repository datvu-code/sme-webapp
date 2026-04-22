import { useLazyQuery } from '@apollo/client';
import omit from 'lodash/omit';
import { useCallback, useMemo } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import client from '../../../../apollo';
import mutate_coCheckRepOrderIdExist from '../../../../graphql/mutate_coCheckRepOrderIdExist';
import query_mktProcessPromotions from '../../../../graphql/query_mktProcessPromotions';
import { OPTIONS_PAYMENT_METHOD, OPTIONS_TYPE_DELIVERY } from '../order-manual/OrderManualHelper';
import { HE_THONG_TU_DONG_TAO, NEW_ADDRESS, NHAP_TAY, OLD_ADDRESS, UNUSEABLE, USEABLE, getPayloadPromotion, getTotalDiscount, getTotalPriceVariant, get_order_at_and_ship_expired_at } from './helpers';
import { ORDER_V2_KEYS, customer_recipient_address, customer_unit, key_voucher_order, key_voucher_product } from './scripts';
import dayjs from 'dayjs';
import { useOrderScript } from './OrderV2Script';
import { SOURCE } from '../source';

export const OPTIONS_RULE_CHECK = [
    { label: <FormattedMessage defaultMessage='Cho khách thử hàng' />, value: 'Cho khách thử hàng' },
    { label: <FormattedMessage defaultMessage='Cho khách xem hàng, không cho thử' />, value: 'Cho khách xem hàng, không cho thử' },
    { label: <FormattedMessage defaultMessage='Không cho xem hàng' />, value: 'Không cho xem hàng' }
]

const useOrderV2 = () => {
    const { _detail } = useOrderScript();
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const listInfoDetails = [
        {
            label: formatMessage({ defaultMessage: "Họ và tên" }),
            type: "name",
        },
        {
            label: formatMessage({ defaultMessage: "Số điện thoại" }),
            type: "phone",
        },
        {
            label: formatMessage({ defaultMessage: "Tỉnh/Thành phố" }),
            type: "province_code",
        },
        {
            label: formatMessage({ defaultMessage: "Quận/Huyện" }),
            type: "district_code",
        },
        {
            label: formatMessage({ defaultMessage: "Phường/Xã" }),
            type: "ward_code",
        },
        {
            label: formatMessage({ defaultMessage: "Địa chỉ chi tiết" }),
            type: "address",
        },
    ]

    const OPTIONS_GEN_ID = [
        { value: NHAP_TAY, label: formatMessage({ defaultMessage: "Nhập tay" }) },
        { value: HE_THONG_TU_DONG_TAO, label: formatMessage({ defaultMessage: "Hệ thống tự động tạo" }) }
    ]

    const addressBaseSchema = useMemo(() => {
        const _schema = {
            [`name`]: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Họ và tên" }) }))
                .min(3, formatMessage({ defaultMessage: "{name} tối thiểu {length} ký tự" }, { length: 3, name: formatMessage({ defaultMessage: "Họ và tên" }) }))
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Họ và tên" }).toLowerCase() }))
                .test('chua-ky-tu-space-o-dau-cuoi', formatMessage({ defaultMessage: 'Họ và tên không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return true;
                    },
                )
                .test('chua-ky-tu-2space', formatMessage({ defaultMessage: 'Họ và tên không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return true;
                    },
                ),
            [`phone`]: Yup.string()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Số điện thoại" }).toLowerCase() }))
                .max(15, formatMessage({ defaultMessage: "Độ dài số điện thoại người mua tối đa {number} số" }, { number: 15 }))
                .min(10, formatMessage({ defaultMessage: "Độ dài số điện thoại người mua tối thiểu {number} số" }, { number: 10 }))
                .test(
                    'sai-dinh-dang-phone',
                    'Số điện thoại người mua không hợp lệ',
                    (value, context) => {
                        if (!!value) {
                            return (/^((\+84)|0)([0-9]{9,13})$/g.test(value))
                        }
                        return true;
                    },
                ),
            [`address`]: Yup.string()
                .nullable()
                .max(225, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 225, name: formatMessage({ defaultMessage: "Địa chỉ chi tiết" }) }))
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Địa chỉ chi tiết" }).toLowerCase() }))
            ,
            [`province_code`]: Yup.object()
                .nullable()
                .required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Tỉnh/thành phố" }).toLowerCase() })),
            // [`is_new_address`]: Yup.number()
            //     .nullable(),
            [`district_code`]: Yup.object()
                .nullable()
                .when('is_new_address', (value) => {
                    if (value == 0) {
                        return Yup.object().required(
                            formatMessage(
                                { defaultMessage: 'Vui lòng chọn {name}' },
                                { name: formatMessage({ defaultMessage: 'Quận/huyện' }).toLowerCase() }
                            )
                        )
                    }
                }),
            ward_code: Yup.object()
                .nullable()
                .when(`district_code`, {
                    is: values => {
                        return !(!!values && values[`value`] == '755'); // côn đảo thì không required
                    },
                    then: Yup.object().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Phường/xã" }).toLowerCase() })),
                }),
        }
        return _schema
    }, [])

    const queryCheckRepOrderIdExist = async (value) => {
        let { data } = await client.mutate({
            mutation: mutate_coCheckRepOrderIdExist,
            fetchPolicy: 'network-only',
            variables: {
                ref_id: value
            }
        })
        return data?.coCheckRepOrderIdExist?.count_exists > 0;
    }

    const OPTION_TYPE_ADDRESS = [
        {
            value: OLD_ADDRESS,
            label: formatMessage({ defaultMessage: "Theo đơn vị hành chính cũ" }),
        },
        {
            value: NEW_ADDRESS,
            label: formatMessage({ defaultMessage: "Theo đơn vị hành chính mới" }),
        },
    ];

    const pre_check_createOrder = (values, transportUnit, itemsLength, variantsOrder, loadingUploadFile, isApproved) => {
        const customer = values[customer_unit];
        const customerRecipientAddress = values[customer_recipient_address];
        const totalPrice = getTotalPriceVariant(variantsOrder, values)
        const totalDiscount = getTotalDiscount(variantsOrder, values)

        if (values[ORDER_V2_KEYS.promotion_seller_amount] > (totalPrice - totalDiscount)) {
            addToast(formatMessage({ defaultMessage: 'Mã giảm giá không thể lớn hơn giá trị sản phẩm' }), { appearance: 'error' })
            return false;
        }
        // if (!customer?.id && !customer?.sc_customer_id) { // check thêm sc_customer_id cho case đơn web
        if (!customer) { // check thêm sc_customer_id cho case đơn web
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn khách hàng' }), { appearance: 'error' })
            return false;
        }

        if(customer && !customer?.name){
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập họ và tên khách hàng' }), { appearance: 'error' })
            return false;
        }

        if (!customerRecipientAddress?.id && !customerRecipientAddress?.sc_recipient_address_id) { // check thêm sc_recipient_address_id cho case đơn web
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn địa chỉ nhận hàng' }), { appearance: 'error' })
            return false;
        }

        if (!itemsLength) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'error' })
            return false;
        }

        const [order_at, ship_expired_at] = get_order_at_and_ship_expired_at(values)
        if (ship_expired_at == null ) return true;
        if (order_at > ship_expired_at) {
            addToast(formatMessage({ defaultMessage: 'Ngày dự kiến bàn giao ĐVVC không thể trước ngày phát sinh đơn' }), { appearance: 'error' })
            return false;
        }

        const last3Month = dayjs().subtract(89, 'day').unix()
        if (order_at < last3Month) {
            addToast(formatMessage({ defaultMessage: 'Ngày phát sinh đơn phải trong vòng 3 tháng gần đây' }), { appearance: 'error' })
            return false;
        }

        if (ship_expired_at < last3Month) {
            addToast(formatMessage({ defaultMessage: 'Ngày dự kiến bàn giao ĐVVC phải trong vòng 3 tháng gần đây' }), { appearance: 'error' })
            return false;
        }

        if (transportUnit) {
            if (!values[`service_logistic`] && values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[1].value && !values?.current_logistic) {
                addToast(formatMessage({ defaultMessage: 'Bạn cần chọn 1 dịch vụ vận chuyển trước khi lưu' }), { appearance: 'error' })
                return false;
            }
        }

        if (loadingUploadFile) {
            addToast(formatMessage({ defaultMessage: 'Phiếu vận đơn đang tải lên. Xin vui lòng thử lại sau.' }), { appearance: 'error' })
            return false;
        }
        if (
            Array.isArray(values[ORDER_V2_KEYS.attachments]) &&
            values[ORDER_V2_KEYS.attachments].some(att => !att.source)
        ) {
            addToast(
                formatMessage({
                    defaultMessage: "File chưa hợp lệ, vui lòng chọn lại"
                }),
                { appearance: "error" }
            )
            return false
        }
        return true
    }

    const clearLogistic = useCallback((setFieldValue, values) => {
        if (!!values?.service_logistic)
            setFieldValue('service_logistic', null); // clear dịch vụ đã chọn
        if (!values?.reCaculateFee)
            setFieldValue('reCaculateFee', true); // hiện lại nút tính phí vận chuyển
        if (!!values?.insuranceFee)
            setFieldValue("insuranceFee", null) // clear phí khai giá
        if (!!values?.current_logistic)
            setFieldValue('current_logistic', null)
        const _logistic_shipping_fee = 0
        if (values?.fixed_shipping_fee_value === undefined) {
            setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee, 0)// 2 cái này luôn phải đi cùng nhau
        }
        setFieldValue(ORDER_V2_KEYS.shipping_original_fee, 0)
        setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee_percent, 0)// 2 cái này luôn phải đi cùng nhau
        const shipping_config_fee = values[ORDER_V2_KEYS.shipping_config_fee] || 0
        const has_shipping_config_fee = (_detail?.source == SOURCE.WEB || _detail?.source == SOURCE.SOCIAL) ? 1 : (values[ORDER_V2_KEYS.has_shipping_config_fee] || 0)
        setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, has_shipping_config_fee == 0 ? 0 : shipping_config_fee);
        setFieldValue(ORDER_V2_KEYS.self_shipping_fee, has_shipping_config_fee == 0 ? 0 : shipping_config_fee);
        setFieldValue(ORDER_V2_KEYS.shipping_config_fee, has_shipping_config_fee == 0 ? 0 : shipping_config_fee);
    }, [])

    const [processPromotion] = useLazyQuery(query_mktProcessPromotions)

    const verifyPromotion = (_variantsOrder, setFieldValue, values, voucherProduct, voucherOrder, hasApplied = true) => {
        const promotion_ids = [voucherProduct, voucherOrder].map(_ => _?.id).filter(Boolean)
        if (!promotion_ids.length) return Promise.resolve();
        const payload = getPayloadPromotion(values, promotion_ids, _variantsOrder)
        return processPromotion({ variables: payload, fetchPolicy: "no-cache" }).then(({ data }) => {
            const _p = data?.mktProcessPromotions?.vouchers?.find(v => v?.id == voucherProduct?.id)
            const _o = data?.mktProcessPromotions?.vouchers?.find(v => v?.id == voucherOrder?.id)
            if (!hasApplied) {
                // case verify khi bấm apply vào đơn => loại bỏ voucher không hợp lệ luôn
                const invalidVoucherCode = [_p, _o]?.filter(_ => !_?.can_use)?.map(_ => _?.code).filter(Boolean);
                if (invalidVoucherCode.length) {
                    addToast(formatMessage({ defaultMessage: "Voucher bạn chọn {invalid} không khả dụng, vui lòng chọn voucher khác" }, { invalid: invalidVoucherCode.join(", ") }))
                }
                if (_p?.can_use == USEABLE) {
                    setFieldValue(key_voucher_product, _p)
                }
                else {
                    setFieldValue(key_voucher_product, null)
                }
                if (_o?.can_use == USEABLE) {
                    setFieldValue(key_voucher_order, _o)
                }
                else {
                    setFieldValue(key_voucher_order, null)
                }
            }
            else {
                // case verify khi thay đổi thông tin => update lại giá, giữ giá cũ nếu như verify bị không hợp lệ
                if (_p?.can_use == USEABLE) {
                    setFieldValue(key_voucher_product, _p)
                }
                else if (!!_p && _p?.can_use == UNUSEABLE) { // verify ra không hợp lệ thì cần giữ lại giá cũ để hiện cảnh báo thôi
                    setFieldValue(key_voucher_product, {
                        ...values[key_voucher_product],
                        ...omit(_p, ['discount_price'])
                    })
                }

                if (_o?.can_use == USEABLE) {
                    setFieldValue(key_voucher_order, _o)
                }
                else if (!!_o && _o?.can_use == UNUSEABLE) { // verify ra không hợp lệ thì cần giữ lại giá cũ để hiện cảnh báo thôi
                    setFieldValue(key_voucher_order, {
                        ...values[key_voucher_order],
                        ...omit(_o, ['discount_price'])
                    })
                }
            }
        })
    }
    return {
        listInfoDetails,
        addressBaseSchema,
        OPTIONS_GEN_ID,
        queryCheckRepOrderIdExist,
        OPTION_TYPE_ADDRESS,
        pre_check_createOrder,
        clearLogistic,
        verifyPromotion
    }
}

export default useOrderV2