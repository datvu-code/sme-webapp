import gql from "graphql-tag";

export default gql`
query adsGetCampaignViewConfig ($campaign_type: String!) {
    adsGetCampaignViewConfig (campaign_type: $campaign_type) {
        data {
            pinned_fields
            required_fields 
            selected_fields
            system_default_fields
        }
        message
        success
    }
}
`