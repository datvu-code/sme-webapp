import gql from "graphql-tag";

export default gql`
  mutation adsUpdateCampaign(
    $campaign_info: AdsCampaignInfoInput!
    $update_type: String!
    $updated_by: String
  ) {
    adsUpdateCampaign(
      campaign_info: $campaign_info
      update_type: $update_type
      updated_by: $updated_by
    ) {
      message
      success
    }
  }
`;

