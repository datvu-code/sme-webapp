import gql from 'graphql-tag';

export default gql`
  query scConversationAuthorizationUrl($connector_channel_code: String!, $is_business: Int, $on_conversion: Int) {
    scConversationAuthorizationUrl(connector_channel_code: $connector_channel_code, is_business: $is_business, on_conversion: $on_conversion) {
      authorization_url
    }
  }
`;
