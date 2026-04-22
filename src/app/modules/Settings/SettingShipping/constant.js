import { permission } from 'process'
import { defineMessages } from 'react-intl'

const defineTextTab = defineMessages({
    settingService: {
        defaultMessage: 'Cấu hình dịch vụ vận chuyển'
    },
    settingShippingFee: {
        defaultMessage: 'Cấu hình phí vận chuyển'
    },
})

const TABS = [
    {
        title: defineTextTab.settingService,
        key: "setting-service",
        authKey: "group_setting_shipping_configuration_view",
        position: 1,
    },
    {
        title: defineTextTab.settingShippingFee,
        key: "setting-shipping-fee",
        authKey: "shipping_config_fee_view",
        position: 2,
    }
];


export { TABS }