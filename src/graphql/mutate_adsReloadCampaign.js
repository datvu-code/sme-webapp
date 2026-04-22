import gql from "graphql-tag";

export default gql`
mutation adsReloadCampaign($ads_campaign_id: Int!, $updated_by: String) {
    adsReloadCampaign(ads_campaign_id: $ads_campaign_id, updated_by: $updated_by) {
        message
        success
    }
}
`;