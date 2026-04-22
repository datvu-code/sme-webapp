import gql from 'graphql-tag';

export default gql`
mutation invokeAdsAdvertiserAuthorized($ads_advertiser_id: Int!) {
  invokeAdsAdvertiserAuthorized(ads_advertiser_id: $ads_advertiser_id) {
    success
    message
  }
}
`;

