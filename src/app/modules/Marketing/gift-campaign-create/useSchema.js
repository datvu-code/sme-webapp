import * as Yup from "yup";
import { fixed, SCRIPT_GIFT_CAMPAIGN } from "./scripts";
import { GIFT_APPLY_MODE_OPTIONS } from "./constant";

const { useIntl } = require("react-intl");

const useSchema = () => {
    const { formatMessage } = useIntl();
    const getGiftSchema = () => {
        return {
            [SCRIPT_GIFT_CAMPAIGN.name]: Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng nhập tên chương trình' }))
                .max(120, formatMessage({ defaultMessage: 'Tên chương trình tối đa 120 ký tự.' })),
            [SCRIPT_GIFT_CAMPAIGN.channel]: Yup.array().when(
                ["check_channel", SCRIPT_GIFT_CAMPAIGN.item_by_type],
                {
                    is: (check_channel) => check_channel,
                    then: Yup.array().required(formatMessage({ defaultMessage: 'Vui lòng chọn sàn' })),
                    otherwise: Yup.array().notRequired(),
                }
            ),
            [SCRIPT_GIFT_CAMPAIGN.check_channel]: Yup.bool(),
            [SCRIPT_GIFT_CAMPAIGN.store]: Yup.array().when(
                ["check_store", SCRIPT_GIFT_CAMPAIGN.item_by_type],
                {
                    is: (check_store) => check_store,
                    then: Yup.array().required(formatMessage({ defaultMessage: 'Vui lòng chọn gian hàng' })),
                    otherwise: Yup.array().notRequired(),
                }
            ),
            [SCRIPT_GIFT_CAMPAIGN.check_store]: Yup.bool(),
            [SCRIPT_GIFT_CAMPAIGN.timeHappening]: Yup.array()
                .of(
                    Yup.date()
                        .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn đầy đủ thời gian' }))
                )
                .required(formatMessage({ defaultMessage: 'Vui lòng chọn thời gian diễn ra' }))
                .test(
                    'timeHappening',
                    formatMessage({ defaultMessage: 'Vui lòng chọn đủ thời gian bắt đầu và kết thúc' }),
                    function (value) {
                        return Array.isArray(value) && value.length === 2 && value.every(Boolean);
                    }
                ),
            [SCRIPT_GIFT_CAMPAIGN.minPrice]: Yup.number().when("check_minPrice", {
                is: true,
                then: Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập giá trị tối thiểu' }))
                    .min(1, formatMessage({ defaultMessage: 'Giá trị tối thiểu phải lớn hơn 0đ' }))
                    .max(120000000, formatMessage({ defaultMessage: 'Giá trị tối thiểu phải nhỏ hơn 120.000.000đ' })),
                otherwise: Yup.number().notRequired(),
            }),
            [SCRIPT_GIFT_CAMPAIGN.check_minPrice]: Yup.bool(),
            [SCRIPT_GIFT_CAMPAIGN.check_product]: Yup.bool(),
            radio_single_1: Yup.string(),
            [SCRIPT_GIFT_CAMPAIGN.minProductQuantity]: Yup.number().when("check_minProductQuantity", {
                is: true,
                then: Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng sản phẩm tối thiểu' }))
                    .min(1, formatMessage({ defaultMessage: 'Số lượng mua tối thiểu phải lớn hơn 0' }))
                    .max(9999, formatMessage({ defaultMessage: 'Số lượng mua tối thiểu phải nhỏ hơn 9999' })),
                otherwise: Yup.number().notRequired(),
            }),
            [SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity]: Yup.bool(),
            [SCRIPT_GIFT_CAMPAIGN.maxOfGift]: Yup.number().when(["radio_single_1", "gifts"], {
                is: (radio_single_1, gifts) => {
                    // Tính tổng số lượng variants (tổng minBuy của tất cả variants)
                    const giftQuantity = (gifts?.fixed || []).reduce((acc, p) => {
                        const smeVariants = p?.sme_catalog_product_variants?.reduce((acc, v) => acc + (v?.minBuy || 0), 0) || 0;
                        const scVariants = p?.productVariants?.reduce((acc, v) => acc + (v?.minBuy || 0), 0) || 0;
                        return acc + smeVariants + scVariants;
                    }, 0);
                    return radio_single_1 == GIFT_APPLY_MODE_OPTIONS[0].value && giftQuantity >= 0;
                },
                then: Yup.number()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng quà tặng tối đa' }))
                    .max(9999, formatMessage({ defaultMessage: 'Số lượng quà tặng tối đa phải nhỏ hơn 9999' }))
                    .test('max-of-gift', formatMessage({ defaultMessage: 'Số lượng quà tặng tối đa phải nhỏ hơn hoặc bằng số lượng quà tặng' }), function (value) {
                        // Tính tổng số lượng variants (tổng minBuy của tất cả variants)
                        const giftQuantity = (this.parent[SCRIPT_GIFT_CAMPAIGN.gifts]?.[fixed] || []).reduce((acc, p) => {
                            const smeVariants = p?.sme_catalog_product_variants?.reduce((acc, v) => acc + (v?.minBuy || 0), 0) || 0;
                            const scVariants = p?.productVariants?.reduce((acc, v) => acc + (v?.minBuy || 0), 0) || 0;
                            return acc + smeVariants + scVariants;
                        }, 0);

                        // Kiểm tra điều kiện min dựa trên giftQuantity
                        if (giftQuantity > 0) {
                            // Khi có quà: value phải từ 1 đến giftQuantity
                            if (value < 1) {
                                return this.createError({
                                    message: formatMessage({ defaultMessage: 'Số lượng quà tặng tối đa phải lớn hơn 0' })
                                });
                            }
                            return value <= giftQuantity;
                        } else {
                            // Khi không có quà: value phải = 0
                            return value === 0;
                        }
                    }),
                otherwise: Yup.number().notRequired(),
            }),
            [SCRIPT_GIFT_CAMPAIGN.crm_customer]: Yup.array().when("check_crm_customer", {
                is: true,
                then: Yup.array().required(formatMessage({ defaultMessage: 'Vui lòng chọn khách hàng' })),
                otherwise: Yup.array().notRequired(),
            }),
            [SCRIPT_GIFT_CAMPAIGN.check_crm_customer]: Yup.bool(),
        }
    }
    return {
        getGiftSchema
    }
}

export default useSchema;