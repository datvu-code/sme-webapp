import * as Yup from "yup";
import { useIntl } from "react-intl";
import { CONFIG_SHIPPING_SCRIPT } from "./setting-shipping-script";
import { buildDynamicSchema } from "./setting-shipping-helper";

export default function useSettingShippingSchema() {
    const { formatMessage } = useIntl();

    const baseSchema = {
        [CONFIG_SHIPPING_SCRIPT.list_store_id]: Yup.array()
            .min(1, formatMessage({ defaultMessage: "Vui lòng chọn ít nhất một gian hàng" }))
            .required(formatMessage({ defaultMessage: "Vui lòng chọn gian hàng" })),
        [CONFIG_SHIPPING_SCRIPT.shipping_config_fee]: Yup.number()
            .typeError(formatMessage({ defaultMessage: "Giá trị phải là số" }))
            .required(formatMessage({ defaultMessage: "Vui lòng nhập phí cấu hình vận chuyển" }))
            .min(0, formatMessage({ defaultMessage: "Phí phải lớn hơn hoặc bằng 0đ" }))
            .max(120000000, formatMessage({ defaultMessage: "Phí phải nhỏ hơn hoặc bằng 120.000.000đ" })),
    };

    const get_setting_shipping_schema = (listConfigs) =>
        buildDynamicSchema(listConfigs, baseSchema);

    return { get_setting_shipping_schema };
}