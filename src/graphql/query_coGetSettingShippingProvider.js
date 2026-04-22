import gql from "graphql-tag";

export default gql`
  query coGetSettingShippingProvider {
    coGetSettingShippingProvider {
      is_shipping_provider_auto_select
      providers_connected_id
      service_code
      sme_warehouse_ids
      service_adds
      is_auto_routing_logistic_shop
      logistic_provider_shop_id
    }
  }
`;
