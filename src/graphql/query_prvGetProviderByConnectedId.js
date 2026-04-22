import gql from "graphql-tag";

export default gql`
  query prvGetProviderByConnectedId($connected_id: Int!) {
    prvGetProviderByConnectedId(connected_id: $connected_id) {
      auth_type
      category {
        description
        id
        name
      }
      code
      description
      email
      id
      logistic_service_adds {
        code
        label
      }
      logistic_services {
        code
        label
      }
      logo
      name
      system_code
      providerConnected {
        id
        last_connected_at
        last_disconnected_at
        provider_id
        provider_name
        system_code
        link_webhook
        status
        settings
        sme_brand_id
      }
    }
  }
`;
