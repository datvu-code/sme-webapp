import React, { createContext, useContext, useMemo } from "react";
import { useIntl } from "react-intl";
import { CUSTOMER_INFO_SCRIPT, TemplateField } from "./customer-info-script";

const CustomerInfoScriptContext = createContext({ script: {} });
function useCustomerInfoScript() {
    return useContext(CustomerInfoScriptContext);
}

const CustomerInfoScriptProvider = ({ children, detail }) => {
    const { formatMessage } = useIntl();

    const scripts = useMemo(() => ({
        // section info identifier
        [CUSTOMER_INFO_SCRIPT.name]: new TemplateField({ required: true, label: formatMessage({ defaultMessage: "Họ và tên" }), placeholder: formatMessage({ defaultMessage: "Nhập họ và tên" }) }),
        [CUSTOMER_INFO_SCRIPT.phone]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Số điện thoại" }), placeholder: formatMessage({ defaultMessage: "Nhập số điện thoại" }) }),
        [CUSTOMER_INFO_SCRIPT.tax_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Mã số thuế" }), placeholder: formatMessage({ defaultMessage: "Nhập mã số thuế" }) }),
        [CUSTOMER_INFO_SCRIPT.email]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Email" }), placeholder: formatMessage({ defaultMessage: "Nhập email" }) }),
        [CUSTOMER_INFO_SCRIPT.personal_id_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "CCCD/CMND/Hộ chiếu" }), placeholder: formatMessage({ defaultMessage: "Nhập CCCD/CMND/Hộ chiếu" }) }),
        [CUSTOMER_INFO_SCRIPT.global_fb_id]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Facebook global ID" }), placeholder: formatMessage({ defaultMessage: "Nhập Facebook global ID" }) }),

        // section info customer
        [CUSTOMER_INFO_SCRIPT.sex]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Giới tính" }), placeholder: formatMessage({ defaultMessage: "Nhập giới tính" }) }),
        [CUSTOMER_INFO_SCRIPT.birthday]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Ngày sinh" }), placeholder: formatMessage({ defaultMessage: "Nhập ngày sinh" }) }),
        [CUSTOMER_INFO_SCRIPT.marital_status]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Tình trạng hôn nhân" }), placeholder: formatMessage({ defaultMessage: "Tình trạng hôn nhân" }) }),

        // section info address
        [CUSTOMER_INFO_SCRIPT.is_new]: new TemplateField({ required: false }),
        [CUSTOMER_INFO_SCRIPT.province_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Tỉnh/Thành phố" }), placeholder: formatMessage({ defaultMessage: "Chọn Tỉnh/Thành phố" }) }),
        [CUSTOMER_INFO_SCRIPT.district_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Quận/Huyện" }), placeholder: formatMessage({ defaultMessage: "Chọn Quận/Huyện" }) }),
        [CUSTOMER_INFO_SCRIPT.ward_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Phường/Xã" }), placeholder: formatMessage({ defaultMessage: "Chọn Phường/Xã" }) }),
        [CUSTOMER_INFO_SCRIPT.address]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Địa chỉ chi tiết" }), placeholder: formatMessage({ defaultMessage: "Nhập địa chỉ chi tiết" }) }),

        // section other info
        [CUSTOMER_INFO_SCRIPT.is_blacklist]: new TemplateField({ required: false }),
        [CUSTOMER_INFO_SCRIPT.status]: new TemplateField({ required: false }),
        [CUSTOMER_INFO_SCRIPT.assigned_staff]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Nhân viên phụ trách" }), placeholder: formatMessage({ defaultMessage: "Chọn nhân viên phụ trách" }) }),
        [CUSTOMER_INFO_SCRIPT.note]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Ghi chú" }), placeholder: formatMessage({ defaultMessage: "Nhập ghi chú" }) }),
        [CUSTOMER_INFO_SCRIPT.tags]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Tag" }), placeholder: formatMessage({ defaultMessage: "Nhập tag" }) }),
        [CUSTOMER_INFO_SCRIPT.connector_channel_code]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Kênh bán" }), placeholder: formatMessage({ defaultMessage: "Chọn kênh bán" }) }),
        [CUSTOMER_INFO_SCRIPT.list_store_id]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Gian hàng" }), placeholder: formatMessage({ defaultMessage: "Chọn gian hàng" }) }),
        [CUSTOMER_INFO_SCRIPT.ref_customer_id]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Mã tham chiếu" }), placeholder: formatMessage({ defaultMessage: "Nhập mã tham chiếu" }) }),
        [CUSTOMER_INFO_SCRIPT.seller_username]: new TemplateField({ required: false, label: formatMessage({ defaultMessage: "Tên tài khoản" }), placeholder: formatMessage({ defaultMessage: "Nhập tên tài khoản" }) }),
    }), [detail]);

    for (let k in CUSTOMER_INFO_SCRIPT) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            // console.error(k)
        }
    }

    return (
        <CustomerInfoScriptContext.Provider value={{ scripts }}>
            {children}
        </CustomerInfoScriptContext.Provider>
    )
}

// Check enable field
// ------------------------------

export { useCustomerInfoScript, CustomerInfoScriptProvider }