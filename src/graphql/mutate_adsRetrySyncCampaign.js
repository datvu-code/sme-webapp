import gql from 'graphql-tag';

export default gql`
mutation adsRetrySyncCampaign($campaign_id: Int!) {
    adsRetrySyncCampaign(campaign_id: $campaign_id) {
        message
        success
    }
}
`;