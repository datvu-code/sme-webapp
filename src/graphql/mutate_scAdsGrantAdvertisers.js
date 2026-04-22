import gql from 'graphql-tag';

export default gql`
mutation scAdsGrantAdvertisers($store_id: Int!, $advertiser_ref_ids: [String]!) {
  scAdsGrantAdvertisers(store_id: $store_id, advertiser_ref_ids: $advertiser_ref_ids) {
    message
    success
  }
}
`;

