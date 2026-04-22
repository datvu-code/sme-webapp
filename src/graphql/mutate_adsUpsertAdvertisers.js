import gql from 'graphql-tag';

export default gql`
mutation adsUpsertAdvertisers(
  $connector_channel_code: String!
  $list_advertiser: [AdsAdvertiserInput!]!
  $sc_connected_id: Int!
) {
  adsUpsertAdvertisers(
    connector_channel_code: $connector_channel_code
    list_advertiser: $list_advertiser
    sc_connected_id: $sc_connected_id
  ) {
    message
    success
    results {
      id
      status
      ref_id
      reason
    }
  }
}
`;

