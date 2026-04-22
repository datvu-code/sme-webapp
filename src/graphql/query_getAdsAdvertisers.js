import gql from 'graphql-tag';

export default gql`
query getAdsAdvertisers($search: AdsSearchAdvertiserInput) {
  getAdsAdvertisers(search: $search) {
    id
    name
    ref_id
    status
    owner_bc_name
    accountAuthorized {
      name
      ref_shop_id
      last_connected_at
      authorization_expired_at
      connector_channel_code
    }
  }
}
`;

