import gql from "graphql-tag";

export default gql`
  query coGetListSettingShippingConfigFee($store_id: Int) {
    coGetListSettingShippingConfigFee(store_id: $store_id) {
      list_setting_shipping_fee {
        created_at
        id
        list_store_id
        shipping_config_fee
        updated_at
      }
      message
      success
    } 
    op_connector_channels {
      code
      id
      logo_asset_id
      logo_asset_url
      name
    } 
  }
`;
