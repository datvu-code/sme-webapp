import React, { createContext, useContext, useMemo } from 'react'
import { CONFIG_SHIPPING_SCRIPT, TemplateField } from './setting-shipping-script';
import { useIntl } from 'react-intl';

const SettingShippingScriptContext = createContext({ script: {} });
function useSettingShippingScript() {
    return useContext(SettingShippingScriptContext);
}

const SettingShippingScriptProvider = ({ children, detail }) => {
    const { formatMessage } = useIntl();

    const scripts = useMemo(() => ({
        [CONFIG_SHIPPING_SCRIPT.id]: new TemplateField(),
        [CONFIG_SHIPPING_SCRIPT.list_store_id]: new TemplateField({ required: true, placeholder: formatMessage({ defaultMessage: "Chọn Gian hàng" }) }),
        [CONFIG_SHIPPING_SCRIPT.shipping_config_fee]: new TemplateField({ required: true, placeholder: formatMessage({ defaultMessage: "Nhập Phí vận chuyển" }) }),
    }), [detail]);

    for (let k in CONFIG_SHIPPING_SCRIPT) {
        try {
            scripts[k].setName(k)
        } catch (e) {
            // console.error(k)
        }
    }

    return (
        <SettingShippingScriptContext.Provider value={{ scripts }}>
            {children}
        </SettingShippingScriptContext.Provider>
    )
}

export { SettingShippingScriptProvider, useSettingShippingScript }