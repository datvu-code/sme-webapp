import { useIntl } from "react-intl"
import { CUSTOMER_INFO_SCRIPT } from "./customer-info-script"
import * as Yup from "yup"

export default function useCustomerInfoSchema() {
    const { formatMessage } = useIntl()

    // --- Thông tin định danh ---
    const get_info_identifier_schema = () => {
        return {
            [CUSTOMER_INFO_SCRIPT.name]: Yup.string()
                .required(
                    formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "tên khách hàng" }) })
                ),

            [CUSTOMER_INFO_SCRIPT.phone]: Yup.string()
                .nullable()
                .test(
                    "valid-phone-format",
                    formatMessage({ defaultMessage: "Số điện thoại chỉ được chứa số và có thể bắt đầu bằng +" }),
                    (value) => {
                        if (!value) return true
                        return /^[+0-9]+$/.test(value)
                    }
                )
                .test(
                    "valid-phone-length",
                    formatMessage({ defaultMessage: "Số điện thoại phải có độ dài hợp lệ" }),
                    (value) => {
                        if (!value) return true
                        if (value.startsWith("+")) {
                            return value.length >= 11 && value.length <= 13
                        } else if (value.startsWith("0")) {
                            return value.length >= 9 && value.length <= 11
                        }
                        return false
                    }
                )
                .test(
                    "valid-vietnam-prefix",
                    formatMessage({ defaultMessage: "Đầu số điện thoại không hợp lệ" }),
                    (value) => {
                        if (!value) return true
                        let normalized = value
                        if (normalized.startsWith("+84")) {
                            normalized = "0" + normalized.slice(3)
                        }
                        const validPrefixes = ["03", "05", "07", "08", "09"]
                        return validPrefixes.some((prefix) => normalized.startsWith(prefix))
                    }
                ),

            [CUSTOMER_INFO_SCRIPT.email]: Yup.string()
                .nullable()
                .max(
                    100,
                    formatMessage({ defaultMessage: "{name} tối đa {max} ký tự" }, { name: formatMessage({ defaultMessage: "Email" }), max: 100 })
                )
                .matches(
                    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                    formatMessage({ defaultMessage: "Email không hợp lệ hoặc chứa ký tự không được phép" })
                ),

            [CUSTOMER_INFO_SCRIPT.personal_id_code]: Yup.string()
                .nullable()
                .matches(/^[A-Z0-9]+$/, formatMessage({ defaultMessage: "CCCD chỉ được chứa chữ in hoa (A–Z) và số (0–9)" })),

            [CUSTOMER_INFO_SCRIPT.tax_code]: Yup.string()
                .nullable()
                .matches(/^[0-9]*$/, formatMessage({ defaultMessage: "Mã số thuế chỉ được chứa số" })),
        }
    }

    // --- Thông tin khách hàng ---
    const get_customer_info_schema = () => {
        return {
            [CUSTOMER_INFO_SCRIPT.occupation]: Yup.string()
                .nullable()
                .max(
                    100,
                    formatMessage({ defaultMessage: "{name} tối đa {max} ký tự" }, { name: formatMessage({ defaultMessage: "Nghề nghiệp" }), max: 100 })
                ),
        }
    }

    // --- Thông tin khác ---
    const get_other_info_schema = () => {
        return {
            [CUSTOMER_INFO_SCRIPT.note]: Yup.string()
                .nullable()
                .max(
                    500,
                    formatMessage({ defaultMessage: "{name} tối đa {max} ký tự" }, { name: formatMessage({ defaultMessage: "Ghi chú" }), max: 500 })
                ),
        }
    }

    return {
        get_info_identifier_schema,
        get_customer_info_schema,
        get_other_info_schema,
    }
}
