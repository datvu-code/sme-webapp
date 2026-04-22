import gql from 'graphql-tag';

export default gql`
mutation coGiftChangePriorityCampaign($new_priority: Int!, $campaign_id: Int!) {
  coGiftChangePriorityCampaign(campaign_id: $campaign_id, new_priority: $new_priority) {
    message
    success
  }
}
`;
