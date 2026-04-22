import gql from 'graphql-tag';

export default gql`
mutation coGiftUpdateCampaign(
  $gift_campaign_info: GiftCampaignInfo,
  $list_cond_item: [GiftCondItemInput],
  $list_reward: [GiftRewardInput]) {
    coGiftUpdateCampaign(
    gift_campaign_info: $gift_campaign_info,
    list_cond_item: $list_cond_item,
    list_reward:  $list_reward
  )
  {
    message
    success
  }
}
`;
