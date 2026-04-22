import gql from 'graphql-tag';

export default gql`
mutation coGiftChangeActiveCampaign($new_status: Int!, $campaign_id: Int!) {
  coGiftChangeActiveCampaign(campaign_id: $campaign_id, new_status: $new_status) {
    message
    success
  }
}
`;
