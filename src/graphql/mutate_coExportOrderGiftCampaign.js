import gql from 'graphql-tag';

export default gql`
mutation coExportOrderGiftCampaign($gift_campaign_id: Int!) {
  coExportOrderGiftCampaign(gift_campaign_id: $gift_campaign_id) {
    file_name
    url
    success
    message
  }
}
`;
