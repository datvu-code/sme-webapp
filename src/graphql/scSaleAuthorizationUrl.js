import gql from 'graphql-tag';

export default gql`
query scSaleAuthorizationUrl($connector_channel_code: String!, $is_business: Int) {
  scSaleAuthorizationUrl(connector_channel_code: $connector_channel_code, is_business: $is_business) {
    authorization_url
  }
}

`;
