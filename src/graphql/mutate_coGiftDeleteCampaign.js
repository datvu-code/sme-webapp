import gql from 'graphql-tag';

export default gql`
mutation coGiftDeleteCampaign($campaign_id: Int!) {
  coGiftDeleteCampaign(campaign_id: $campaign_id) {
    message
    success
  }
}
`;
