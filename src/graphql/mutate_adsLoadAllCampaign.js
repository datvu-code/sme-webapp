import gql from "graphql-tag";

export default gql`
mutation adsLoadAllCampaign (
  $campaign_type: String!,
  $connector_channel_code: String!,
  $updated_by: String,
  $advertiser_ids: [Int]
) {
    adsLoadAllCampaign (
      campaign_type: $campaign_type,
      connector_channel_code: $connector_channel_code,
      updated_by: $updated_by,
      advertiser_ids: $advertiser_ids
    ) {
        message
        success
        tracking_id
    }
}
`;