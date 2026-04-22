import gql from "graphql-tag";

export default gql`
    mutation coSaveSettingShippingFee($list_setting_shipping_fee: [SettingShippingConfigFeeInput!]!) {
        coSaveSettingShippingFee(list_setting_shipping_fee: $list_setting_shipping_fee) {
            message
            success
        }
    }
`;