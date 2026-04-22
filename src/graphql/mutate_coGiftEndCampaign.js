import gql from 'graphql-tag';

export default gql`
mutation coGiftEndCampaign( $campaign_id: Int!) {
  coGiftEndCampaign(campaign_id: $campaign_id) {
    message
    success
  }
}
`;
